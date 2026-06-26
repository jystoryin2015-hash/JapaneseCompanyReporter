from fastapi import APIRouter

from app.api.routes import agent, health, reports

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
api_router.include_router(agent.router, prefix="/agent", tags=["agent"])
