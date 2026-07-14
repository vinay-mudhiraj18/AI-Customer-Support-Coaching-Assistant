"""
Embeddings provider.
Wraps sentence-transformers via LangChain for document and query embedding.
"""

from functools import lru_cache

from langchain_community.embeddings import HuggingFaceEmbeddings
from loguru import logger

from config.settings import get_settings

settings = get_settings()


@lru_cache(maxsize=1)
def get_embeddings() -> HuggingFaceEmbeddings:
    """
    Return a cached HuggingFaceEmbeddings instance.

    Uses sentence-transformers/all-MiniLM-L6-v2 by default:
    - 384-dimensional embeddings
    - Fast inference (~14,000 sentences/second on CPU)
    - Good quality for semantic search

    The model is downloaded on first call and cached locally.
    """
    logger.info(
        "Loading embedding model",
        model=settings.embedding_model,
    )

    embeddings = HuggingFaceEmbeddings(
        model_name=settings.embedding_model,
        model_kwargs={"device": "cpu"},
        encode_kwargs={
            "normalize_embeddings": True,  # Cosine similarity works better with normalized vectors
            "batch_size": 32,
        },
    )

    logger.success(f"Embedding model '{settings.embedding_model}' loaded.")
    return embeddings
