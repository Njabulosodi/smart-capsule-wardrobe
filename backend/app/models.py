from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(80), default="You")
    home_city: Mapped[str] = mapped_column(String(120), default="Johannesburg")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    preferences: Mapped["UserPreference"] = relationship(back_populates="user", uselist=False)
    clothing_items: Mapped[list["ClothingItem"]] = relationship(back_populates="user")


class ContextMode(Base):
    __tablename__ = "context_modes"

    id: Mapped[int] = mapped_column(primary_key=True)
    key: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    label: Mapped[str] = mapped_column(String(80))
    min_formality: Mapped[int] = mapped_column(Integer, default=1)
    max_formality: Mapped[int] = mapped_column(Integer, default=5)


class UserPreference(Base):
    __tablename__ = "user_preferences"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True)
    temperature_sensitivity: Mapped[int] = mapped_column(Integer, default=0)
    prefers_loose_fit: Mapped[bool] = mapped_column(Boolean, default=True)
    rain_caution: Mapped[int] = mapped_column(Integer, default=1)
    commute_minutes: Mapped[int] = mapped_column(Integer, default=30)
    notifications_enabled: Mapped[bool] = mapped_column(Boolean, default=False)

    user: Mapped[User] = relationship(back_populates="preferences")


class ClothingItem(Base):
    __tablename__ = "clothing_items"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    name: Mapped[str] = mapped_column(String(120))
    category: Mapped[str] = mapped_column(String(40), index=True)
    color: Mapped[str] = mapped_column(String(40))
    style: Mapped[str] = mapped_column(String(80))
    weather_suitability: Mapped[str] = mapped_column(String(120), default="mild")
    image_uri: Mapped[str | None] = mapped_column(String(500), nullable=True)
    warmth_rating: Mapped[int] = mapped_column(Integer)
    formality_level: Mapped[int] = mapped_column(Integer)
    water_resistant: Mapped[bool] = mapped_column(Boolean, default=False)
    breathable: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user: Mapped[User] = relationship(back_populates="clothing_items")


class WeatherSnapshot(Base):
    __tablename__ = "weather_snapshots"

    id: Mapped[int] = mapped_column(primary_key=True)
    city: Mapped[str] = mapped_column(String(120))
    current_temp_c: Mapped[float] = mapped_column(Float)
    morning_temp_c: Mapped[float] = mapped_column(Float)
    afternoon_temp_c: Mapped[float] = mapped_column(Float)
    humidity: Mapped[int] = mapped_column(Integer)
    rain_probability: Mapped[float] = mapped_column(Float)
    wind_kph: Mapped[float] = mapped_column(Float)
    uv_index: Mapped[float] = mapped_column(Float)
    summary: Mapped[str] = mapped_column(String(240))
    captured_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class OutfitRecommendation(Base):
    __tablename__ = "outfit_recommendations"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    context_mode: Mapped[str] = mapped_column(String(40))
    item_ids: Mapped[str] = mapped_column(String(200))
    score: Mapped[float] = mapped_column(Float)
    confidence: Mapped[str] = mapped_column(String(40))
    headline: Mapped[str] = mapped_column(String(240))
    reasoning: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class FeedbackEntry(Base):
    __tablename__ = "feedback_entries"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    recommendation_id: Mapped[int] = mapped_column(ForeignKey("outfit_recommendations.id"))
    feedback_type: Mapped[str] = mapped_column(String(60))
    note: Mapped[str | None] = mapped_column(String(300), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class SurveyResponse(Base):
    __tablename__ = "survey_responses"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    closet_size: Mapped[str] = mapped_column(String(40))
    outfit_pick_time: Mapped[str] = mapped_column(String(40))
    upload_interest: Mapped[int] = mapped_column(Integer)
    upload_blocker: Mapped[str] = mapped_column(String(80))
    useful_feature: Mapped[str] = mapped_column(String(120))
    willingness_to_pay: Mapped[str] = mapped_column(String(80))
    age: Mapped[str] = mapped_column(String(40))
    gender: Mapped[str] = mapped_column(String(40))
    city: Mapped[str] = mapped_column(String(120))
    beta_email: Mapped[str] = mapped_column(String(160))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
