# Backend

FastAPI backend with LangGraph, PostgreSQL, and Redis for the Japan Company Intelligence app.

## Stack

- **FastAPI** — HTTP API
- **LangGraph** — agent workflow orchestration
- **PostgreSQL** — persistent storage (SQLAlchemy async + Alembic)
- **Redis** — caching and session/thread state

## Quick start

### With Docker (recommended)

From the project root:

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

API: http://localhost:8000  
Docs: http://localhost:8000/docs

### Local development

Start PostgreSQL and Redis (via Docker or locally), then:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Run migrations:

```bash
alembic upgrade head
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/health` | Liveness check |
| GET | `/api/v1/ready` | Readiness (Postgres + Redis) |
| POST | `/api/v1/agent/run` | Run LangGraph agent for a company |

### Example: run agent

```bash
curl -X POST http://localhost:8000/api/v1/agent/run \
  -H "Content-Type: application/json" \
  -d '{"company_name": "Sony"}'
```

## Project structure

```
backend/
├── app/
│   ├── main.py           # FastAPI app entry
│   ├── config.py         # Settings (pydantic-settings)
│   ├── api/              # Routes and dependencies
│   ├── core/             # Database & Redis clients
│   ├── models/           # SQLAlchemy models
│   ├── schemas/          # Pydantic request/response models
│   └── services/agent/   # LangGraph workflow
├── alembic/              # Database migrations
├── requirements.txt
└── Dockerfile
```

## Environment variables

See `.env.example` for all options. Key variables:

- `POSTGRES_*` — PostgreSQL connection
- `REDIS_*` — Redis connection
- `OPENAI_API_KEY` — optional, for future LLM-powered report generation
- `CORS_ORIGINS` — allowed frontend origins (default: `http://localhost:3000`)
