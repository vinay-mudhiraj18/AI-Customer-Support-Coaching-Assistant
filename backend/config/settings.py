"""
Application settings loaded from environment variables.
Uses Pydantic Settings for validation and type safety.
"""

from functools import lru_cache
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Central configuration for the AI-CSCA backend.
    All values are read from environment variables or .env file.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # --- Application ---
    app_name: str = "AI-CSCA"
    app_version: str = "1.0.0"
    app_env: str = "development"
    debug: bool = True
    secret_key: str = "change_this_to_a_long_random_secret_key"

    # --- Server ---
    host: str = "0.0.0.0"
    port: int = 8000
    allowed_origins: str = "http://localhost:5173,http://localhost:3000"

    # --- Grok API ---
    grok_api_key: str = ""
    grok_base_url: str = "https://api.groq.com/openai/v1"
    grok_model: str = "llama-3.3-70b-versatile"

    # --- Gemini API ---
    gemini_api_key: str = ""
    gemini_base_url: str = "https://generativelanguage.googleapis.com/v1beta/openai/"
    gemini_model: str = "gemini-2.5-flash"

    # --- Database ---
    database_url: str = "sqlite+aiosqlite:///./ai_csca.db"

    # --- ChromaDB ---
    chroma_persist_directory: str = "./vectorstore/chroma_data"
    chroma_collection_name: str = "knowledge_base"

    # --- Embeddings ---
    embedding_model: str = "all-MiniLM-L6-v2"

    # --- RAG ---
    rag_chunk_size: int = 500
    rag_chunk_overlap: int = 50
    rag_top_k: int = 4

    # --- File Upload ---
    upload_dir: str = "./knowledge_base/documents"
    max_file_size_mb: int = 20
    allowed_file_types: str = "pdf,txt,docx"

    # --- Logging ---
    log_level: str = "INFO"
    log_file: str = "./logs/ai_csca.log"

    @property
    def cors_origins(self) -> List[str]:
        """Parse comma-separated origins into a list."""
        return [origin.strip() for origin in self.allowed_origins.split(",")]

    @property
    def allowed_extensions(self) -> List[str]:
        """Parse comma-separated file types into a list."""
        return [ext.strip().lower() for ext in self.allowed_file_types.split(",")]

    @property
    def max_file_size_bytes(self) -> int:
        """Convert MB to bytes."""
        return self.max_file_size_mb * 1024 * 1024

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() == "production"


@lru_cache()
def get_settings() -> Settings:
    """
    Returns a cached Settings instance.
    Use this as a FastAPI dependency via Depends(get_settings).
    """
    return Settings()
