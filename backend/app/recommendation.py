from itertools import product

from sqlalchemy.orm import Session

from .models import ClothingItem, OutfitRecommendation, UserPreference
from .schemas import OutfitOption, RecommendationRead, WeatherRead


REQUIRED_CATEGORIES = ("Tops", "Bottoms", "Shoes")
OPTIONAL_CATEGORIES = ("Jackets", "Accessories")


def generate_recommendation(
    db: Session,
    user_id: int,
    context_mode: str,
    weather: WeatherRead,
) -> RecommendationRead:
    items = db.query(ClothingItem).filter(ClothingItem.user_id == user_id).all()
    preferences = db.query(UserPreference).filter(UserPreference.user_id == user_id).one()
    recent = (
        db.query(OutfitRecommendation)
        .filter(OutfitRecommendation.user_id == user_id)
        .order_by(OutfitRecommendation.created_at.desc())
        .limit(5)
        .all()
    )
    recent_sets = {entry.item_ids for entry in recent}

    candidates = _build_candidates(items, context_mode, weather)
    scored = [
        _score_candidate(candidate, weather, preferences, context_mode, recent_sets)
        for candidate in candidates
    ]
    scored.sort(key=lambda option: option[0], reverse=True)

    if not scored:
        raise ValueError("Add at least a top, bottom, and shoes before requesting an outfit.")

    score, selected, reasons = scored[0]
    confidence = _confidence_label(score, len(recent))
    headline = _headline(confidence, weather)
    layer_suggestion = _layer_suggestion(selected, weather)
    rain_alert = _rain_alert(selected, weather, preferences)

    item_ids = ",".join(str(item.id) for item in selected)
    record = OutfitRecommendation(
        user_id=user_id,
        context_mode=context_mode,
        item_ids=item_ids,
        score=round(score, 2),
        confidence=confidence,
        headline=headline,
        reasoning="\n".join(reasons),
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    alternatives = [
        OutfitOption(
            item_ids=[item.id for item in option_items],
            item_names=[item.name for item in option_items],
            score=round(option_score, 2),
            reason=option_reasons[0],
        )
        for option_score, option_items, option_reasons in scored[1:3]
    ]

    return RecommendationRead(
        id=record.id,
        context_mode=context_mode,
        items=selected,
        score=round(score, 2),
        confidence=confidence,
        headline=headline,
        reasoning=reasons,
        layer_suggestion=layer_suggestion,
        rain_alert=rain_alert,
        weather=weather,
        alternatives=alternatives,
        created_at=record.created_at,
    )


def _build_candidates(
    items: list[ClothingItem],
    context_mode: str,
    weather: WeatherRead,
) -> list[list[ClothingItem]]:
    grouped = {category: [item for item in items if item.category == category] for category in REQUIRED_CATEGORIES}
    if any(not grouped[category] for category in REQUIRED_CATEGORIES):
        return []

    jackets = [item for item in items if item.category == "Jackets"]
    accessories = [item for item in items if item.category == "Accessories"]
    should_layer = weather.morning_temp_c <= 16 or weather.afternoon_temp_c - weather.morning_temp_c >= 7

    candidates: list[list[ClothingItem]] = []
    for base in product(*(grouped[category] for category in REQUIRED_CATEGORIES)):
        base_items = list(base)
        if should_layer and jackets:
            for jacket in jackets:
                candidates.append(base_items + [jacket])
        else:
            candidates.append(base_items)

        if weather.rain_probability >= 0.45 and accessories:
            candidates.append(base_items + [accessories[0]])

    filtered = [_filter_context(candidate, context_mode) for candidate in candidates]
    return [
        candidate
        for candidate in filtered
        if all(any(item.category == category for item in candidate) for category in REQUIRED_CATEGORIES)
    ]


def _filter_context(candidate: list[ClothingItem], context_mode: str) -> list[ClothingItem]:
    if context_mode == "formal_event":
        formal = [item for item in candidate if item.formality_level >= 3]
        return formal if len(formal) >= 3 else candidate
    if context_mode == "exercise":
        active = [item for item in candidate if item.style.lower() in {"active", "sport", "casual"}]
        return active if len(active) >= 3 else candidate
    return candidate


def _score_candidate(
    candidate: list[ClothingItem],
    weather: WeatherRead,
    preferences: UserPreference,
    context_mode: str,
    recent_sets: set[str],
) -> tuple[float, list[ClothingItem], list[str]]:
    reasons: list[str] = []
    score = 60.0
    avg_temp = (weather.morning_temp_c + weather.afternoon_temp_c) / 2
    warmth_target = _warmth_target(avg_temp, preferences.temperature_sensitivity)
    warmth_total = sum(item.warmth_rating for item in candidate)
    warmth_gap = abs(warmth_total - warmth_target)
    score -= warmth_gap * 7
    reasons.append(f"Warmth is close to today's comfort target ({warmth_total} vs {warmth_target}).")

    if weather.afternoon_temp_c - weather.morning_temp_c >= 7:
        has_jacket = any(item.category == "Jackets" for item in candidate)
        score += 14 if has_jacket else -12
        reasons.append("The day warms up noticeably, so a removable layer is useful.")

    if weather.rain_probability >= 0.45:
        has_protection = any(item.water_resistant for item in candidate)
        score += 16 if has_protection else -14
        reasons.append("Rain risk is elevated, so water-resistant pieces get priority.")

    if weather.humidity >= 65 or weather.afternoon_temp_c >= 25:
        breathable_count = sum(1 for item in candidate if item.breathable)
        score += breathable_count * 4
        reasons.append("Breathable items are favored for warmth and humidity.")

    formality = sum(item.formality_level for item in candidate) / len(candidate)
    if context_mode == "workday":
        score += 8 if 2.5 <= formality <= 4.5 else -8
        reasons.append("The formality level stays suitable for a normal workday.")
    elif context_mode == "casual":
        score += 8 if formality <= 3.5 else -6
        reasons.append("The outfit keeps the day casual and low-effort.")
    elif context_mode == "formal_event":
        score += 12 if formality >= 3.5 else -12
        reasons.append("More polished items are preferred for a formal context.")
    elif context_mode == "exercise":
        score += 10 if any(item.style.lower() in {"active", "sport"} for item in candidate) else -10
        reasons.append("Movement-friendly pieces are preferred for exercise.")

    item_ids = ",".join(str(item.id) for item in candidate)
    if item_ids in recent_sets:
        score -= 10
        reasons.append("This exact combination appeared recently, so it is slightly de-prioritized.")

    return max(score, 0), candidate, reasons


def _warmth_target(avg_temp: float, sensitivity: int) -> int:
    if avg_temp < 12:
        base = 12
    elif avg_temp < 18:
        base = 10
    elif avg_temp < 24:
        base = 8
    else:
        base = 6
    return base + sensitivity


def _confidence_label(score: float, history_count: int) -> str:
    if history_count < 2:
        return "Learning"
    if score >= 72:
        return "High Confidence"
    return "Low Confidence"


def _headline(confidence: str, weather: WeatherRead) -> str:
    if confidence == "High Confidence":
        return "You’ll probably feel comfortable in light, flexible layers today."
    if weather.rain_probability >= 0.45:
        return "A rain-aware option should make the day feel easier."
    return "This looks like a steady option while IntelliNest learns your comfort patterns."


def _layer_suggestion(items: list[ClothingItem], weather: WeatherRead) -> str | None:
    if any(item.category == "Jackets" for item in items):
        return "Wear the jacket early, then remove it when the afternoon warms up."
    if weather.afternoon_temp_c - weather.morning_temp_c >= 7:
        return "A removable layer would help if you add one to your capsule."
    return None


def _rain_alert(items: list[ClothingItem], weather: WeatherRead, preferences: UserPreference) -> str | None:
    threshold = 0.35 if preferences.rain_caution >= 2 else 0.5
    if weather.rain_probability < threshold:
        return None
    if any(item.water_resistant for item in items):
        return "Rain is possible later; this outfit includes some protection."
    return "Rain is possible later; consider swapping in water-resistant shoes."
