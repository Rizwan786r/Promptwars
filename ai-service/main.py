import os
from urllib.parse import urlencode

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

app = FastAPI(title="ResQ Swarm AI", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY", "")

@app.get("/health")
async def health():
    integrations = {
        "gemini": "connected" if GEMINI_API_KEY else "not_configured",
        "openweather": "connected" if OPENWEATHER_API_KEY else "not_configured",
        "maps": "demo_fallback",
    }
    return {"status": "healthy", "mode": "live" if GEMINI_API_KEY and OPENWEATHER_API_KEY else "demo", "service": "resq-swarm-ai", "integrations": integrations}

@app.post("/api/agents/run")
async def run_agents(payload: dict | None = None):
    payload = payload or {}
    lat = payload.get("lat", 20.28)
    lon = payload.get("lon", 85.82)
    weather = None

    if OPENWEATHER_API_KEY:
        params = urlencode({"lat": lat, "lon": lon, "appid": OPENWEATHER_API_KEY, "units": "metric"})
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(f"https://api.openweathermap.org/data/2.5/weather?{params}")
            if response.is_success:
                data = response.json()
                weather = {
                    "temperature_c": data["main"]["temp"],
                    "humidity": data["main"]["humidity"],
                    "wind_mps": data["wind"]["speed"],
                    "condition": data["weather"][0]["description"],
                    "source": "OpenWeather",
                    "verified": True,
                }

    summary = "Flood relief workflow prepared three affected-area priorities."
    if GEMINI_API_KEY:
        body = {"contents": [{"parts": [{"text": "Create a concise disaster operations summary in JSON for a simulated flood affecting three villages. Do not claim real-time conditions; mark this as demo."}]}]}
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent",
                params={"key": GEMINI_API_KEY},
                json=body,
            )
            if response.is_success:
                candidates = response.json().get("candidates", [])
                if candidates:
                    summary = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", summary)

    return {
        "run_id": "RUN-DEMO-001",
        "status": "awaiting_approval",
        "mode": "live" if GEMINI_API_KEY and OPENWEATHER_API_KEY else "demo",
        "summary": summary,
        "weather": weather,
        "warnings": ["Live external data does not replace field verification; dispatch requires human approval."],
    }
