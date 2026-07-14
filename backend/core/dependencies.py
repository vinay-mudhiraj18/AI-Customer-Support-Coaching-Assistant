"""
FastAPI dependency injection container.
Provides shared resources (DB session, settings, services) to route handlers.
"""

from typing import AsyncGenerator

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from config.settings import Settings, get_settings
from database.session import AsyncSessionLocal


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    Yield an async SQLAlchemy session per request.
    Ensures the session is always closed after the request completes.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


def get_app_settings(
    settings: Settings = Depends(get_settings),
) -> Settings:
    """
    Dependency that provides the application settings.
    Primarily used for injecting settings into route handlers cleanly.
    """
    return settings
