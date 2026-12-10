# ResQ Swarm AI

Autonomous emergency-response and supply-chain coordination platform.

## Services

- `frontend/` — React + Vite responsive operations command center
- `backend/` — Express REST API with Zod validation, Helmet, CORS, rate limiting, and tests
- `ai-service/` — FastAPI/Pydantic specialist-agent relief workflow with Gemini/OpenWeather integrations
- `supabase/` — PostgreSQL schema, RLS policies, atomic stock functions, and demo seed data

## Run locally

```powershell
npm install
npm install --prefix frontend
npm install --prefix backend
npm run dev
```

Windows AI environment:

```powershell
.venv\Scripts\python.exe -m uvicorn ai-service.main:app --reload --host 127.0.0.1 --port 8000
```

## Tests

```powershell
npm run test
npm run test:frontend
```

## Demo and live modes

The application uses clearly labelled demo records and deterministic fallbacks when external credentials or services are unavailable. Real Gemini and OpenWeather integration is enabled through environment variables. Dispatch operations require human approval.

## Production

https://resq-swarm-ai.vercel.app

## Repository

https://github.com/Rizwan786r/Promptwars
