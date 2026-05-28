from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import (
    ClothingItem,
    ContextMode,
    FeedbackEntry,
    OutfitRecommendation,
    SurveyResponse,
    UserPreference,
    WeatherSnapshot,
)
from .recommendation import generate_recommendation
from .schemas import (
    ClothingItemCreate,
    ClothingItemRead,
    FeedbackCreate,
    PreferenceRead,
    PreferenceUpdate,
    RecommendationRequest,
    RecommendationRead,
    SurveyResponseCreate,
    SurveyResponseRead,
    WeatherRead,
)
from .weather import get_weather

Base.metadata.create_all(bind=engine)

app = FastAPI(title="IntelliNest API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/clothing-items", response_model=ClothingItemRead)
def upload_clothing_item(payload: ClothingItemCreate, db: Session = Depends(get_db)):
    item = ClothingItem(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@app.get("/wardrobe", response_model=list[ClothingItemRead])
def get_wardrobe(user_id: int = 1, db: Session = Depends(get_db)):
    return db.query(ClothingItem).filter(ClothingItem.user_id == user_id).all()


@app.get("/weather", response_model=WeatherRead)
def weather(city: str = "Johannesburg", db: Session = Depends(get_db)):
    result = get_weather(city)
    snapshot = WeatherSnapshot(**result.model_dump())
    db.add(snapshot)
    db.commit()
    return result


@app.post("/recommendations/generate", response_model=RecommendationRead)
def recommendation(payload: RecommendationRequest, db: Session = Depends(get_db)):
    try:
        result = generate_recommendation(
            db=db,
            user_id=payload.user_id,
            context_mode=payload.context_mode,
            weather=get_weather(payload.city),
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return result


@app.get("/recommendations/history")
def outfit_history(user_id: int = 1, db: Session = Depends(get_db)):
    rows = (
        db.query(OutfitRecommendation)
        .filter(OutfitRecommendation.user_id == user_id)
        .order_by(OutfitRecommendation.created_at.desc())
        .limit(20)
        .all()
    )
    return [
        {
            "id": row.id,
            "context_mode": row.context_mode,
            "item_ids": [int(item_id) for item_id in row.item_ids.split(",") if item_id],
            "score": row.score,
            "confidence": row.confidence,
            "headline": row.headline,
            "created_at": row.created_at,
        }
        for row in rows
    ]


@app.post("/feedback")
def submit_feedback(payload: FeedbackCreate, db: Session = Depends(get_db)):
    feedback = FeedbackEntry(**payload.model_dump())
    db.add(feedback)

    preferences = db.query(UserPreference).filter(UserPreference.user_id == payload.user_id).one()
    if payload.feedback_type == "Too Cold":
        preferences.temperature_sensitivity = min(preferences.temperature_sensitivity + 1, 2)
    elif payload.feedback_type == "Too Warm":
        preferences.temperature_sensitivity = max(preferences.temperature_sensitivity - 1, -2)
    elif payload.feedback_type == "Needed Rain Protection":
        preferences.rain_caution = min(preferences.rain_caution + 1, 3)

    db.commit()
    return {"status": "saved", "preference_adjustment": PreferenceRead.model_validate(preferences)}


@app.get("/preferences", response_model=PreferenceRead)
def get_preferences(user_id: int = 1, db: Session = Depends(get_db)):
    preferences = db.query(UserPreference).filter(UserPreference.user_id == user_id).one_or_none()
    if not preferences:
        raise HTTPException(status_code=404, detail="Preferences not found.")
    return preferences


@app.patch("/preferences", response_model=PreferenceRead)
def update_preferences(payload: PreferenceUpdate, user_id: int = 1, db: Session = Depends(get_db)):
    preferences = db.query(UserPreference).filter(UserPreference.user_id == user_id).one_or_none()
    if not preferences:
        raise HTTPException(status_code=404, detail="Preferences not found.")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(preferences, key, value)
    db.commit()
    db.refresh(preferences)
    return preferences


@app.get("/context-modes")
def context_modes(db: Session = Depends(get_db)):
    return db.query(ContextMode).all()


@app.post("/survey-responses", response_model=SurveyResponseRead)
def submit_survey_response(payload: SurveyResponseCreate, db: Session = Depends(get_db)):
    response = SurveyResponse(**payload.model_dump())
    db.add(response)
    db.commit()
    db.refresh(response)
    return response
