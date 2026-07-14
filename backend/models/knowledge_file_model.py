"""
ORM model for knowledge base files.
Tracks uploaded documents and their indexing status in ChromaDB.
"""

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import String, Text, DateTime, Enum as SAEnum, func
from sqlalchemy.orm import Mapped, mapped_column

from database.base import Base


class KnowledgeFileModel(Base):
    """
    Represents a document uploaded to the knowledge base.

    Status lifecycle:
        pending  → File uploaded, not yet processed
        indexing → Currently being chunked and embedded
        indexed  → Successfully stored in ChromaDB
        failed   → Processing failed (see error_message)
    """

    __tablename__ = "knowledge_files"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
    )
    filename: Mapped[str] = mapped_column(String(255), nullable=False, unique=True)
    original_filename: Mapped[str] = mapped_column(String(255), nullable=False)
    file_type: Mapped[str] = mapped_column(
        SAEnum("pdf", "txt", "docx", name="file_type_enum"),
        nullable=False,
    )
    file_size: Mapped[int] = mapped_column(nullable=False, default=0)  # bytes
    status: Mapped[str] = mapped_column(
        SAEnum("pending", "indexing", "indexed", "failed", name="file_status"),
        nullable=False,
        default="pending",
    )
    chunk_count: Mapped[int] = mapped_column(default=0)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    indexed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    def __repr__(self) -> str:
        return (
            f"<KnowledgeFile id={self.id!r} filename={self.filename!r} "
            f"status={self.status!r}>"
        )
