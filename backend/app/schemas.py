from datetime import datetime

from pydantic import BaseModel, Field


class ClothingItemCreate(BaseModel):
    user_id: int = 1
    name: str
    category: str
    color: str
    style: str
    weather_suitability: str = "mild"
    image_uri: str | None = None
    warmth_rating: int = Field(ge=1, le=5)
    formality_level: int = Field(ge=1, le=5)
    water_resistant: bool = False
    breathable: bool = False


class ClothingItemRead(ClothingItemCreate):
    id: int

    model_config = {"from_attributes": True}


class WeatherRead(BaseModel):
    city: str
    current_temp_c: float
    morning_temp_c: float
    afternoon_temp_c: float
    humidity: int
    rain_probability: float
    wind_kph: float
    uv_index: float
    summary: str


class RecommendationRequest(BaseModel):
    user_id: int = 1
    context_mode: str = "workday"
    city: str = "Johannesburg"


class OutfitOption(BaseModel):
    item_ids: list[int]
    item_names: list[str]
    score: float
    reason: str


class RecommendationRead(BaseModel):
    id: int
    context_mode: str
    items: list[ClothingItemRead]
    score: float
    confidence: str
    headline: str
    reasoning: list[str]
    layer_suggestion: str | None
    rain_alert: str | None
    weather: WeatherRead
    alternatives: list[OutfitOption]
    created_at: datetime


class FeedbackCreate(BaseModel):
    user_id: int = 1
    recommendation_id: int
    feedback_type: str
    note: str | None = None


class PreferenceRead(BaseModel):
    temperature_sensitivity: int
    prefers_loose_fit: bool
    rain_caution: int
    commute_minutes: int
    notifications_enabled: bool

    model_config = {"from_attributes": True}


class PreferenceUpdate(BaseModel):
    temperature_sensitivity: int | None = Field(default=None, ge=-2, le=2)
    prefers_loose_fit: bool | None = None
    rain_caution: int | None = Field(default=None, ge=0, le=3)
    commute_minutes: int | None = Field(default=None, ge=0, le=180)
    notifications_enabled: bool | None = None


class SurveyResponseCreate(BaseModel):
    user_id: int | None = 1
    closet_size: str
    outfit_pick_time: str
    upload_interest: int = Field(ge=1, le=5)
    upload_blocker: str
    useful_feature: str
    willingness_to_pay: str
    age: str
    gender: str
    city: str
    beta_email: str


class SurveyResponseRead(SurveyResponseCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}
