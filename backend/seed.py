from app.database import Base, SessionLocal, engine
from app.models import ClothingItem, ContextMode, User, UserPreference


Base.metadata.create_all(bind=engine)

db = SessionLocal()
try:
    if not db.query(User).first():
        user = User(name="Maya", home_city="Johannesburg")
        db.add(user)
        db.flush()
        db.add(UserPreference(user_id=user.id, temperature_sensitivity=0, commute_minutes=35))

        modes = [
            ContextMode(key="workday", label="Workday", min_formality=2, max_formality=5),
            ContextMode(key="casual", label="Casual", min_formality=1, max_formality=3),
            ContextMode(key="exercise", label="Exercise", min_formality=1, max_formality=2),
            ContextMode(key="formal_event", label="Formal Event", min_formality=4, max_formality=5),
        ]
        db.add_all(modes)

        db.add_all(
            [
                ClothingItem(
                    user_id=user.id,
                    name="Cream breathable blouse",
                    category="Tops",
                    color="Cream",
                    style="work",
                    weather_suitability="mild,warm",
                    warmth_rating=2,
                    formality_level=4,
                    breathable=True,
                ),
                ClothingItem(
                    user_id=user.id,
                    name="Soft black tee",
                    category="Tops",
                    color="Black",
                    style="casual",
                    weather_suitability="mild,warm",
                    warmth_rating=2,
                    formality_level=2,
                    breathable=True,
                ),
                ClothingItem(
                    user_id=user.id,
                    name="Navy tailored trousers",
                    category="Bottoms",
                    color="Navy",
                    style="work",
                    weather_suitability="cool,mild",
                    warmth_rating=3,
                    formality_level=4,
                ),
                ClothingItem(
                    user_id=user.id,
                    name="Relaxed straight jeans",
                    category="Bottoms",
                    color="Blue",
                    style="casual",
                    weather_suitability="cool,mild",
                    warmth_rating=3,
                    formality_level=2,
                ),
                ClothingItem(
                    user_id=user.id,
                    name="Olive light jacket",
                    category="Jackets",
                    color="Olive",
                    style="casual",
                    weather_suitability="cool,wind",
                    warmth_rating=3,
                    formality_level=3,
                    water_resistant=True,
                ),
                ClothingItem(
                    user_id=user.id,
                    name="Black loafers",
                    category="Shoes",
                    color="Black",
                    style="work",
                    weather_suitability="mild,rain",
                    warmth_rating=2,
                    formality_level=4,
                    water_resistant=True,
                ),
                ClothingItem(
                    user_id=user.id,
                    name="White trainers",
                    category="Shoes",
                    color="White",
                    style="active",
                    weather_suitability="dry,mild",
                    warmth_rating=1,
                    formality_level=1,
                    breathable=True,
                ),
            ]
        )
        db.commit()
finally:
    db.close()

print("Seeded IntelliNest demo data.")
