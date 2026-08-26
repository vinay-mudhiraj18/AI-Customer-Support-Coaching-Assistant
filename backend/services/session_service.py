"""
Session Service — business logic for coaching sessions.
"""

import json
from datetime import datetime, timezone
from typing import List, Optional

from loguru import logger
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from core.exceptions import SessionNotFoundException, SessionAlreadyClosedException
from models.session_model import SessionModel
from schemas.session_schema import SessionCreateRequest, SessionUpdateRequest
from utils.helpers import utc_now


class SessionService:
    """Handles all business logic for session lifecycle management."""

    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def create_session(self, payload: SessionCreateRequest, user_id: str) -> SessionModel:
        """Create and persist a new coaching session."""
        metadata = {}
        if payload.mode.value == "simulator" and payload.difficulty:
            metadata["difficulty"] = payload.difficulty

        session = SessionModel(
            mode=payload.mode.value,
            status="active",
            title=payload.title or f"{payload.mode.value.title()} Session",
            agent_name=payload.agent_name,
            customer_persona=payload.customer_persona.value if payload.customer_persona else None,
            topic=payload.topic,
            metadata_json=json.dumps(metadata) if metadata else None,
            user_id=user_id,
        )
        self._db.add(session)
        await self._db.flush()
        await self._db.refresh(session)

        logger.info(
            "Session created",
            session_id=session.id,
            mode=session.mode,
            persona=session.customer_persona,
        )
        return session

    async def get_session(self, session_id: str, user_id: str) -> SessionModel:
        """Retrieve a session by ID for a specific user. Raises SessionNotFoundException if missing."""
        result = await self._db.execute(
            select(SessionModel).where(SessionModel.id == session_id, SessionModel.user_id == user_id)
        )
        session = result.scalar_one_or_none()
        if not session:
            raise SessionNotFoundException(session_id)
        return session

    async def list_sessions(
        self, user_id: str, limit: int = 20, offset: int = 0
    ) -> tuple[List[SessionModel], int]:
        """Return paginated sessions for a user, most recent first."""
        count_result = await self._db.execute(select(SessionModel).where(SessionModel.user_id == user_id))
        total = len(count_result.scalars().all())

        result = await self._db.execute(
            select(SessionModel)
            .where(SessionModel.user_id == user_id)
            .order_by(desc(SessionModel.created_at))
            .limit(limit)
            .offset(offset)
        )
        sessions = result.scalars().all()
        return list(sessions), total

    async def close_session(self, session_id: str, user_id: str) -> SessionModel:
        """Mark a session as closed."""
        session = await self.get_session(session_id, user_id)
        if session.status == "closed":
            raise SessionAlreadyClosedException(session_id)

        session.status = "closed"
        session.closed_at = utc_now()
        await self._db.flush()
        await self._db.refresh(session)

        logger.info("Session closed", session_id=session_id)
        return session

    async def upload_replay_transcript(self, session_id: str, user_id: str, payload) -> SessionModel:
        """Upload a transcript to a replay session."""
        session = await self.get_session(session_id, user_id)
        if session.mode != "replay":
            raise ValueError("Only replay sessions can accept transcripts")
        
        metadata = {}
        if session.metadata_json:
            metadata = json.loads(session.metadata_json)
        
        metadata["replay_transcript"] = [msg.model_dump() for msg in payload.messages]
        session.metadata_json = json.dumps(metadata)
        
        await self._db.flush()
        await self._db.refresh(session)
        return session

    async def update_session(
        self, session_id: str, user_id: str, payload: SessionUpdateRequest
    ) -> SessionModel:
        """Update mutable session fields."""
        session = await self.get_session(session_id, user_id)

        if payload.status:
            session.status = payload.status.value
        if payload.title is not None:
            session.title = payload.title
        if payload.agent_name is not None:
            session.agent_name = payload.agent_name
        if payload.topic is not None:
            session.topic = payload.topic
        if payload.customer_persona is not None:
            session.customer_persona = payload.customer_persona.value
        if payload.difficulty is not None:
            metadata = {}
            if session.metadata_json:
                try:
                    metadata = json.loads(session.metadata_json)
                except Exception:
                    pass
            metadata["difficulty"] = payload.difficulty
            session.metadata_json = json.dumps(metadata)

        await self._db.flush()
        await self._db.refresh(session)
        return session

    async def delete_session(self, session_id: str, user_id: str) -> None:
        """Permanently delete a session and all its messages/reports."""
        session = await self.get_session(session_id, user_id)
        await self._db.delete(session)
        await self._db.flush()
        logger.info("Session deleted", session_id=session_id)

    async def delete_all_sessions(self, user_id: str) -> None:
        """Permanently delete all sessions for a user."""
        from sqlalchemy import delete
        await self._db.execute(delete(SessionModel).where(SessionModel.user_id == user_id))
        await self._db.flush()
        logger.info("All sessions deleted for user", user_id=user_id)
