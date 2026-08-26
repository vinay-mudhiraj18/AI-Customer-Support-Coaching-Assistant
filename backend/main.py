"""
AI-CSCA Backend — FastAPI Application Entry Point.

Bootstraps the application with:
- CORS middleware
- All REST routers
- WebSocket coaching endpoint
- Custom exception handlers
- Database initialization on startup
- Logging setup
"""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from loguru import logger

from config.settings import get_settings
from core.exceptions import register_exception_handlers
from core.logging_config import setup_logging
from database.init_db import init_db

# Routers
from api.routers.auth import router as auth_router
from api.routers.sessions import router as sessions_router
from api.routers.messages import router as messages_router
from api.routers.reports import router as reports_router
from api.routers.knowledge import router as knowledge_router
from api.routers.transcripts import router as transcripts_router
from api.websocket.coaching_ws import router as websocket_router


settings = get_settings()


# ─── Lifespan ─────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan handler.
    Runs startup logic before yielding, and teardown after.
    """
    # Startup
    setup_logging()
    logger.info(
        "Starting AI-CSCA backend",
        version=settings.app_version,
        env=settings.app_env,
    )

    # Ensure required directories exist
    Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
    Path(settings.chroma_persist_directory).mkdir(parents=True, exist_ok=True)
    Path("./logs").mkdir(parents=True, exist_ok=True)

    # Initialize database tables and seed data
    await init_db()
    logger.success("Database initialized.")

    # Re-index existing knowledge files into ChromaDB
    from database.session import AsyncSessionLocal
    from vectorstore.chroma_store import get_vector_store
    from services.knowledge_service import KnowledgeService

    async with AsyncSessionLocal() as db:
        vector_store = get_vector_store()
        knowledge_svc = KnowledgeService(db, vector_store)
        await knowledge_svc.index_existing_files()
        await db.commit()

    yield

    # Shutdown
    logger.info("Shutting down AI-CSCA backend.")


# ─── Application Factory ──────────────────────────────────────────────────────

def create_application() -> FastAPI:
    """
    Create and configure the FastAPI application instance.
    Using a factory pattern keeps testing simple (no global state).
    """
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "AI-powered Customer Support Coaching Assistant. "
            "Real-time intent analysis, sentiment tracking, knowledge retrieval, "
            "and coaching suggestions for live support conversations."
        ),
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    # ── Middleware ──────────────────────────────────────────────────────────
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    if settings.is_production:
        app.add_middleware(
            TrustedHostMiddleware,
            allowed_hosts=["*.render.com", "localhost"],
        )

    # ── Exception Handlers ──────────────────────────────────────────────────
    register_exception_handlers(app)

    # ── Routers ─────────────────────────────────────────────────────────────
    API_PREFIX = "/api/v1"

    app.include_router(auth_router, prefix=API_PREFIX)
    app.include_router(sessions_router, prefix=API_PREFIX, tags=["Sessions"])
    app.include_router(messages_router, prefix=API_PREFIX, tags=["Messages"])
    app.include_router(reports_router, prefix=API_PREFIX, tags=["Reports"])
    app.include_router(knowledge_router, prefix=API_PREFIX, tags=["Knowledge Base"])
    app.include_router(transcripts_router, prefix=API_PREFIX)
    app.include_router(websocket_router, tags=["WebSocket"])

    # ── Health Check ────────────────────────────────────────────────────────
    @app.get("/health", tags=["Health"])
    async def health_check():
        return {
            "status": "healthy",
            "app": settings.app_name,
            "version": settings.app_version,
            "env": settings.app_env,
        }

    @app.get("/", tags=["Root"])
    async def root():
        return {
            "message": f"Welcome to {settings.app_name} API",
            "docs": "/api/docs",
            "health": "/health",
        }

    return app


app = create_application()


# ─── Development Server ───────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
    )
# Force reload to pick up new .env settings
