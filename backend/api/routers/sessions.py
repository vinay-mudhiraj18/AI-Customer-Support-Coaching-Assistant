"""
Sessions REST Router.
CRUD endpoints for coaching sessions.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from core.dependencies import get_db
from schemas.session_schema import (
    SessionCreateRequest,
    SessionListResponse,
    SessionResponse,
    SessionUpdateRequest,
    ReplayTranscriptRequest,
)
from services.session_service import SessionService

router = APIRouter(prefix="/sessions")


@router.post("", response_model=SessionResponse, status_code=status.HTTP_201_CREATED)
async def create_session(
    payload: SessionCreateRequest,
    db: AsyncSession = Depends(get_db),
) -> SessionResponse:
    """Create a new coaching session."""
    service = SessionService(db)
    session = await service.create_session(payload)
    return SessionResponse.model_validate(session)


@router.get("", response_model=SessionListResponse)
async def list_sessions(
    limit: int = 20,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
) -> SessionListResponse:
    """List all sessions, paginated."""
    service = SessionService(db)
    sessions, total = await service.list_sessions(limit=limit, offset=offset)
    return SessionListResponse(
        total=total,
        sessions=[SessionResponse.model_validate(s) for s in sessions],
    )


@router.get("/{session_id}", response_model=SessionResponse)
async def get_session(
    session_id: str,
    db: AsyncSession = Depends(get_db),
) -> SessionResponse:
    """Get a session by ID."""
    service = SessionService(db)
    session = await service.get_session(session_id)
    return SessionResponse.model_validate(session)


@router.patch("/{session_id}", response_model=SessionResponse)
async def update_session(
    session_id: str,
    payload: SessionUpdateRequest,
    db: AsyncSession = Depends(get_db),
) -> SessionResponse:
    """Update session metadata."""
    service = SessionService(db)
    session = await service.update_session(session_id, payload)
    return SessionResponse.model_validate(session)


@router.post("/{session_id}/replay-transcript", response_model=SessionResponse)
async def upload_replay_transcript(
    session_id: str,
    payload: ReplayTranscriptRequest,
    db: AsyncSession = Depends(get_db),
) -> SessionResponse:
    """Upload a transcript for a replay session."""
    service = SessionService(db)
    session = await service.upload_replay_transcript(session_id, payload)
    return SessionResponse.model_validate(session)


@router.post("/{session_id}/close", response_model=SessionResponse)
async def close_session(
    session_id: str,
    db: AsyncSession = Depends(get_db),
) -> SessionResponse:
    """Close an active session."""
    service = SessionService(db)
    session = await service.close_session(session_id)
    return SessionResponse.model_validate(session)


@router.delete("/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_session(
    session_id: str,
    db: AsyncSession = Depends(get_db),
) -> None:
    """Permanently delete a session."""
    service = SessionService(db)
    await service.delete_session(session_id)


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
async def delete_all_sessions(
    db: AsyncSession = Depends(get_db),
) -> None:
    """Permanently delete all sessions."""
    service = SessionService(db)
    await service.delete_all_sessions()
