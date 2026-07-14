"""
Knowledge Base REST Router.
File upload, listing, search, and deletion.
"""

from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from core.dependencies import get_db
from schemas.knowledge_schema import (
    KnowledgeFileListResponse,
    KnowledgeFileResponse,
    KnowledgeSearchRequest,
    KnowledgeSearchResponse,
)
from services.knowledge_service import KnowledgeService
from vectorstore.chroma_store import get_vector_store

router = APIRouter(prefix="/knowledge")


def _get_knowledge_service(db: AsyncSession = Depends(get_db)) -> KnowledgeService:
    return KnowledgeService(db=db, vector_store=get_vector_store())


@router.post("/upload", response_model=KnowledgeFileResponse, status_code=status.HTTP_201_CREATED)
async def upload_file(
    file: UploadFile = File(...),
    service: KnowledgeService = Depends(_get_knowledge_service),
) -> KnowledgeFileResponse:
    """Upload and index a knowledge base document (PDF, TXT, DOCX)."""
    record = await service.upload_and_index(file)
    return KnowledgeFileResponse.model_validate(record)


@router.get("", response_model=KnowledgeFileListResponse)
async def list_files(
    service: KnowledgeService = Depends(_get_knowledge_service),
) -> KnowledgeFileListResponse:
    """List all indexed knowledge base files."""
    files = await service.list_files()
    return KnowledgeFileListResponse(
        total=len(files),
        files=[KnowledgeFileResponse.model_validate(f) for f in files],
    )


@router.get("/{file_id}", response_model=KnowledgeFileResponse)
async def get_file(
    file_id: str,
    service: KnowledgeService = Depends(_get_knowledge_service),
) -> KnowledgeFileResponse:
    """Get metadata for a specific knowledge file."""
    record = await service.get_file(file_id)
    return KnowledgeFileResponse.model_validate(record)


@router.delete("/{file_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_file(
    file_id: str,
    service: KnowledgeService = Depends(_get_knowledge_service),
) -> None:
    """Delete a knowledge file from the DB, disk, and vector store."""
    await service.delete_file(file_id)


@router.post("/search", response_model=KnowledgeSearchResponse)
async def search_knowledge(
    payload: KnowledgeSearchRequest,
    service: KnowledgeService = Depends(_get_knowledge_service),
) -> KnowledgeSearchResponse:
    """Search the knowledge base directly (for testing/debugging)."""
    from rag.retriever import KnowledgeRetriever
    retriever = KnowledgeRetriever(vector_store=get_vector_store())
    results = await retriever.retrieve(query=payload.query, top_k=payload.top_k)
    return KnowledgeSearchResponse(
        query=payload.query,
        results=results,
        total=len(results),
    )
