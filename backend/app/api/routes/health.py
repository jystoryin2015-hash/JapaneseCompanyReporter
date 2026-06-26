from fastapi import APIRouter
from sqlalchemy import text

from app.config import get_settings
from app.core.database import engine
from app.core.redis import get_redis
from app.schemas.health import HealthResponse, ReadinessResponse

router = APIRouter()
settings = get_settings()


@router.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        app=settings.app_name,
        environment=settings.app_env,
    )


@router.get("/ready", response_model=ReadinessResponse)
async def readiness() -> ReadinessResponse:
    postgres_status = "ok"
    redis_status = "ok"

    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
    except Exception:
        postgres_status = "error"

    try:
        redis = get_redis()
        if not await redis.ping():
            redis_status = "error"
    except Exception:
        redis_status = "error"

    overall = "ok" if postgres_status == "ok" and redis_status == "ok" else "degraded"

    return ReadinessResponse(
        status=overall,
        postgres=postgres_status,
        redis=redis_status,
    )
