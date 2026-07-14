"""
Messages REST Router.
Endpoints for retrieving conversation messages.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from core.dependencies import get_db
from schemas.message_schema import MessageCreateRequest, MessageListResponse, MessageResponse
from services.message_service import MessageService

router = APIRouter(prefix="/sessions/{session_id}/messages")


@router.get("", response_model=MessageListResponse)
async def get_messages(
    session_id: str,
    db: AsyncSession = Depends(get_db),
) -> MessageListResponse:
    """Get all messages for a session."""
    service = MessageService(db)
    messages = await service.get_session_messages(session_id)
    return MessageListResponse(
        session_id=session_id,
        total=len(messages),
        messages=[MessageResponse.model_validate(m) for m in messages],
    )


@router.post("", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def add_message(
    session_id: str,
    payload: MessageCreateRequest,
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    """
    Add a message to a session (Manual Mode — no WebSocket).
    For real-time coaching, use the WebSocket endpoint.
    """
    service = MessageService(db)
    message = await service.add_message(
        session_id=session_id,
        role=payload.role.value,
        content=payload.content,
    )
    return MessageResponse.model_validate(message)


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
async def clear_messages(
    session_id: str,
    db: AsyncSession = Depends(get_db),
) -> None:
    """Clear all messages for a session (Restart Simulation)."""
    service = MessageService(db)
    await service.clear_session_messages(session_id)
    await db.commit()
