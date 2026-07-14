"""
Pydantic schemas for knowledge base file endpoints.
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class KnowledgeFileResponse(BaseModel):
    """Knowledge file metadata returned from the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    filename: str
    original_filename: str
    file_type: str
    file_size: int
    status: str
    chunk_count: int
    description: Optional[str]
    error_message: Optional[str]
    created_at: datetime
    indexed_at: Optional[datetime]


class KnowledgeFileListResponse(BaseModel):
    """List of all knowledge base files."""

    total: int
    files: list[KnowledgeFileResponse]


class KnowledgeSearchRequest(BaseModel):
    """Request body for knowledge base search."""

    query: str
    top_k: int = 4


class KnowledgeSearchResponse(BaseModel):
    """Results from a knowledge base search."""

    query: str
    results: list[dict]
    total: int
