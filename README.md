# IntelliNest Daily Go-To Capsule

IntelliNest is a calm wardrobe recommendation MVP for a small daily capsule: 5-8 frequently worn items, weather-aware recommendations, lightweight feedback, and transparent rule-based reasoning.

## Structure

- `backend/` FastAPI, SQLite, SQLAlchemy, deterministic recommendation engine.
- `frontend/` Expo React Native app with modular screens, a calm UI system, and Zustand state.

## Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

Live weather uses Open-Meteo geocoding and forecast data, so no API key is needed for MVP development. If the weather provider is unreachable, the backend returns a clearly marked sample forecast instead of breaking the morning flow.

## Frontend

```powershell
cd frontend
npm install
npm run start
```

The app expects the API at `http://127.0.0.1:8001`. For a physical device, set `EXPO_PUBLIC_API_BASE_URL` to your machine's LAN URL.

## Product Principles Reflected

- The capsule is intentionally small to reduce setup burden.
- Recommendations use explainable scoring rather than black-box fashion judgment.
- Language is probabilistic and reassuring.
- Feedback is one tap and adjusts comfort preferences locally on the backend.
- The first screen focuses on today's outfit, not feeds, trends, or engagement loops.
