"""
Message Service — business logic for session messages.
"""

from typing import List, Optional

from loguru import logger
from sqlalchemy import delete, select, func
from sqlalchemy.ext.asyncio import AsyncSession

from core.exceptions import SessionNotFoundException
from models.message_model import MessageModel
from models.session_model import SessionModel
from schemas.agent_schema import IntentSentimentOutput, EscalationOutput
from utils.helpers import safe_json_dumps


class MessageService:
    """Handles persistence of conversation messages and AI analysis snapshots."""

    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def clear_session_messages(self, session_id: str) -> None:
        """Delete all messages for a session (Restart Simulation)."""
        await self._db.execute(
            delete(MessageModel).where(MessageModel.session_id == session_id)
        )
        await self._db.flush()
        logger.info("Cleared all messages for session", session_id=session_id)

    async def add_message(
        self,
        session_id: str,
        role: str,
        content: str,
        intent_result: Optional[IntentSentimentOutput] = None,
        escalation_result: Optional[EscalationOutput] = None,
        full_analysis: Optional[dict] = None,
    ) -> MessageModel:
        """
        Persist a message with optional AI analysis snapshot.

        Args:
            session_id: Parent session ID.
            role: 'customer', 'agent', or 'system'.
            content: Message text.
            intent_result: Output from IntentSentimentAgent (customer messages).
            escalation_result: Output from EscalationAgent.
            full_analysis: Combined analysis dict for storage.

        Returns:
            Persisted MessageModel instance.
        """
        # Get next sequence number
        seq_result = await self._db.execute(
            select(func.count(MessageModel.id)).where(
                MessageModel.session_id == session_id
            )
        )
        sequence_number = seq_result.scalar_one() or 0

        message = MessageModel(
            session_id=session_id,
            role=role,
            content=content,
            sequence_number=sequence_number,
        )

        # Attach AI analysis if available
        if intent_result:
            message.intent = intent_result.intent
            message.emotion = intent_result.emotion
            message.sentiment_score = intent_result.sentiment_score
            message.frustration_level = intent_result.frustration_level

        if escalation_result:
            message.escalation_risk = escalation_result.escalation_risk

        if full_analysis:
            message.analysis_json = safe_json_dumps(full_analysis)

        self._db.add(message)
        await self._db.flush()

        logger.debug(
            "Message persisted",
            message_id=message.id,
            session_id=session_id,
            role=role,
            sequence=sequence_number,
        )
        return message

    async def get_session_messages(self, session_id: str) -> List[MessageModel]:
        """Return all messages for a session, ordered by sequence."""
        result = await self._db.execute(
            select(MessageModel)
            .where(MessageModel.session_id == session_id)
            .order_by(MessageModel.sequence_number)
        )
        return list(result.scalars().all())

    async def get_message(self, message_id: str) -> Optional[MessageModel]:
        """Retrieve a single message by ID."""
        result = await self._db.execute(
            select(MessageModel).where(MessageModel.id == message_id)
        )
        return result.scalar_one_or_none()

    async def get_last_agent_message(self, session_id: str) -> Optional[MessageModel]:
        """Return the most recent agent message in a session."""
        result = await self._db.execute(
            select(MessageModel)
            .where(
                MessageModel.session_id == session_id,
                MessageModel.role == "agent",
            )
            .order_by(MessageModel.sequence_number.desc())
            .limit(1)
        )
        return result.scalar_one_or_none()
