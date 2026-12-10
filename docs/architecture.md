# ResQ Swarm AI Architecture

## Frontend
React 19 and Vite provide a responsive command-center interface. Recharts provides analytics, Leaflet/OpenStreetMap provides operations mapping, and React Router provides module navigation. The UI includes accessible labels, keyboard focus, an error boundary, skip navigation, and mobile navigation.

## Backend
Express provides REST endpoints for profiles, disasters, areas, requests, inventory, warehouses, vehicles, relief orders, deliveries, reports, notifications, and AI workflow actions. Zod validates mutating inputs. Helmet, CORS restrictions, and rate limiting protect requests.

## AI service
FastAPI coordinates a seven-specialist relief workflow plus the central orchestrator concept. Pydantic workflow state is used for structured state. Weather, Gemini, deterministic demo fallback, approval checkpoints, execution logs, and verification flags are represented explicitly.

## Database
Supabase PostgreSQL stores operational records. The migration includes UUID keys, timestamps, indexes, check constraints, RLS, role-aware write policies, stock reservation/release functions, and demo data. Supabase Auth and Storage remain available for live deployment.

## Safety
Demo records are explicitly labelled. External weather and AI data are reported as live or fallback by source. High-impact dispatch operations require human approval.
