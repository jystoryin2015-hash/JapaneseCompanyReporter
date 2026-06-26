from collections.abc import AsyncGenerator

from fastapi import Depends
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.redis import get_redis as _get_redis


async def get_session() -> AsyncGenerator[AsyncSession, None]:
    async for session in get_db():
        yield session


def get_redis_client() -> Redis:
    return _get_redis()


def get_thread_id(thread_id: str | None = None) -> str:
    from uuid import uuid4

    return thread_id or str(uuid4())
