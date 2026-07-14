"""
Async SQLAlchemy engine and session factory.
Configured for SQLite with aiosqlite driver.
"""

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from config.settings import get_settings

settings = get_settings()

# Create async engine
# - check_same_thread=False is required for SQLite in async contexts
# - echo=True in debug mode to log all SQL statements
engine: AsyncEngine = create_async_engine(
    settings.database_url,
    echo=settings.debug,
    connect_args={"check_same_thread": False},
    future=True,
)

# Session factory — expire_on_commit=False avoids lazy-load errors after commit
AsyncSessionLocal: async_sessionmaker[AsyncSession] = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)
