from datetime import datetime

import requests

from .schemas import WeatherRead


def _dummy_weather(city: str) -> WeatherRead:
    return WeatherRead(
        city=city,
        current_temp_c=17.0,
        morning_temp_c=14.0,
        afternoon_temp_c=25.0,
        humidity=62,
        rain_probability=0.38,
        wind_kph=14.0,
        uv_index=6.0,
        summary="Sample weather shown because live weather is unavailable right now.",
    )


def get_weather(city: str) -> WeatherRead:
    try:
        return _get_open_meteo_weather(city)
    except requests.RequestException:
        return _dummy_weather(city)
    except (KeyError, IndexError, TypeError, ValueError):
        return _dummy_weather(city)


def _get_open_meteo_weather(city: str) -> WeatherRead:
    geo_url = "https://geocoding-api.open-meteo.com/v1/search"
    geo_response = requests.get(
        geo_url,
        params={"name": city, "count": 1, "language": "en", "format": "json"},
        timeout=8,
    )
    geo_response.raise_for_status()
    locations = geo_response.json().get("results", [])
    if not locations:
        return _dummy_weather(city)

    location = locations[0]
    lat = location["latitude"]
    lon = location["longitude"]
    resolved_city = _location_label(location, city)
    forecast_url = "https://api.open-meteo.com/v1/forecast"
    response = requests.get(
        forecast_url,
        params={
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,uv_index",
            "hourly": "temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m,uv_index",
            "forecast_days": 1,
            "timezone": "auto",
        },
        timeout=8,
    )
    response.raise_for_status()
    data = response.json()
    current = data["current"]
    hourly = data["hourly"]
    morning = _value_for_hour(hourly, "temperature_2m", 8, current["temperature_2m"])
    afternoon = _value_for_hour(hourly, "temperature_2m", 15, current["temperature_2m"])
    rain_probability = max(hourly.get("precipitation_probability", [0])[:12], default=0) / 100

    return WeatherRead(
        city=resolved_city,
        current_temp_c=round(current["temperature_2m"], 1),
        morning_temp_c=round(morning, 1),
        afternoon_temp_c=round(afternoon, 1),
        humidity=round(current.get("relative_humidity_2m") or _value_for_hour(hourly, "relative_humidity_2m", datetime.now().hour, 0)),
        rain_probability=round(rain_probability, 2),
        wind_kph=round(current.get("wind_speed_10m", 0), 1),
        uv_index=round(current.get("uv_index") or _value_for_hour(hourly, "uv_index", 12, 0), 1),
        summary=_summarize_weather(morning, afternoon, rain_probability),
    )


def _location_label(location: dict, fallback: str) -> str:
    name = location.get("name") or fallback
    country = location.get("country")
    return f"{name}, {country}" if country else name


def _value_for_hour(hourly: dict, key: str, target_hour: int, fallback: float) -> float:
    times = hourly.get("time", [])
    values = hourly.get(key, [])
    for index, timestamp in enumerate(times):
        if datetime.fromisoformat(timestamp).hour == target_hour and index < len(values):
            return values[index]
    return fallback


def _summarize_weather(morning: float, afternoon: float, rain_probability: float) -> str:
    shift = afternoon - morning
    if rain_probability >= 0.55:
        rain = " Rain is likely later."
    elif rain_probability >= 0.3:
        rain = " There is a chance of later rain."
    else:
        rain = ""

    if shift >= 7:
        return f"Cooler start, warmer later; removable layers should help.{rain}"
    if morning <= 15 and afternoon <= 20:
        return f"Cool through much of the day; warmth matters.{rain}"
    if afternoon >= 28:
        return f"Warm day; breathable pieces should feel easier.{rain}"
    return f"Mild conditions today.{rain}"
