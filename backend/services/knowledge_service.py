"""
Knowledge Service — manages document upload, indexing, and deletion.
"""

import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import List

from fastapi import UploadFile
from loguru import logger
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from config.settings import get_settings
from core.exceptions import KnowledgeFileNotFoundException, FileUploadException, VectorStoreException
from models.knowledge_file_model import KnowledgeFileModel
from rag.document_loader import DocumentLoader
from rag.chunker import DocumentChunker
from utils.helpers import sanitize_filename
from utils.validators import validate_uploaded_file, validate_file_size
from vectorstore.chroma_store import ChromaVectorStore

settings = get_settings()


class KnowledgeService:
    """Handles the full document ingestion pipeline: upload → chunk → embed → store."""

    def __init__(self, db: AsyncSession, vector_store: ChromaVectorStore) -> None:
        self._db = db
        self._vector_store = vector_store
        self._loader = DocumentLoader()
        self._chunker = DocumentChunker()

    async def upload_and_index(self, file: UploadFile) -> KnowledgeFileModel:
        """
        Upload a document and index it into ChromaDB.

        Pipeline:
            validate → save to disk → load → chunk → embed → store in ChromaDB → persist metadata

        Args:
            file: The uploaded FastAPI UploadFile.

        Returns:
            Persisted KnowledgeFileModel with status='indexed'.
        """
        validate_uploaded_file(file)
        contents = await validate_file_size(file)

        # Build safe unique filename
        ext = Path(file.filename).suffix.lower()
        safe_name = sanitize_filename(Path(file.filename).stem)
        unique_filename = f"{safe_name}_{uuid.uuid4().hex[:8]}{ext}"
        file_path = Path(settings.upload_dir) / unique_filename

        # Save to disk
        file_path.write_bytes(contents)
        logger.info("Knowledge file saved", filename=unique_filename, size=len(contents))

        # Create DB record
        record = KnowledgeFileModel(
            filename=unique_filename,
            original_filename=file.filename,
            file_type=ext.lstrip("."),
            file_size=len(contents),
            status="indexing",
        )
        self._db.add(record)
        await self._db.flush()

        try:
            # Load → Chunk → Embed → Store
            docs = self._loader.load(str(file_path))
            chunks = self._chunker.chunk(docs)
            chunk_count = self._vector_store.add_documents(
                documents=chunks, source_id=record.id
            )

            # Mark as indexed
            record.status = "indexed"
            record.chunk_count = chunk_count
            record.indexed_at = datetime.now(tz=timezone.utc)
            await self._db.flush()

            logger.success(
                "Knowledge file indexed",
                file_id=record.id,
                filename=unique_filename,
                chunks=chunk_count,
            )
        except Exception as e:
            record.status = "failed"
            record.error_message = str(e)[:500]
            await self._db.flush()
            logger.error("Knowledge file indexing failed", filename=unique_filename, error=str(e))
            raise VectorStoreException(str(e))

        return record

    async def list_files(self) -> List[KnowledgeFileModel]:
        """Return all knowledge base files."""
        result = await self._db.execute(
            select(KnowledgeFileModel).order_by(KnowledgeFileModel.created_at.desc())
        )
        return list(result.scalars().all())

    async def get_file(self, file_id: str) -> KnowledgeFileModel:
        """Retrieve a knowledge file by ID."""
        result = await self._db.execute(
            select(KnowledgeFileModel).where(KnowledgeFileModel.id == file_id)
        )
        record = result.scalar_one_or_none()
        if not record:
            raise KnowledgeFileNotFoundException(file_id)
        return record

    async def delete_file(self, file_id: str) -> None:
        """Delete a knowledge file from DB, disk, and ChromaDB."""
        record = await self.get_file(file_id)

        # Remove from ChromaDB
        try:
            self._vector_store.delete_by_source(source_id=file_id)
        except Exception as e:
            logger.warning("Failed to delete from ChromaDB", file_id=file_id, error=str(e))

        # Remove from disk
        file_path = Path(settings.upload_dir) / record.filename
        if file_path.exists():
            file_path.unlink()
            logger.info("Knowledge file deleted from disk", filename=record.filename)

        # Remove from DB
        await self._db.delete(record)
        await self._db.flush()
        logger.info("Knowledge file record deleted", file_id=file_id)

    async def index_existing_files(self) -> None:
        """
        Re-index all files marked as 'indexed' in the DB at startup.
        Ensures ChromaDB is populated even after a fresh deployment.
        """
        result = await self._db.execute(
            select(KnowledgeFileModel).where(KnowledgeFileModel.status == "indexed")
        )
        files = result.scalars().all()

        if not files:
            return

        current_count = self._vector_store.get_collection_count()
        if current_count > 0:
            logger.info("ChromaDB already populated, skipping re-index", count=current_count)
            return

        logger.info(f"Re-indexing {len(files)} knowledge files into ChromaDB...")
        for record in files:
            file_path = Path(settings.upload_dir) / record.filename
            if not file_path.exists():
                logger.warning("File not found on disk, skipping", filename=record.filename)
                continue
            try:
                docs = self._loader.load(str(file_path))
                chunks = self._chunker.chunk(docs)
                self._vector_store.add_documents(chunks, source_id=record.id)
            except Exception as e:
                logger.error("Re-index failed", filename=record.filename, error=str(e))
