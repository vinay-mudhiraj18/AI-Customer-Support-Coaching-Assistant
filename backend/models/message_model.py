"""
ORM model for individual messages within a coaching session.
Stores both conversation messages and AI analysis snapshots.
"""

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import String, Text, DateTime, Enum as SAEnum, ForeignKey, Float, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database.base import Base


class MessageModel(Base):
    """
    Represents a single message in a coaching session.

    Roles:
        customer — Message sent by the customer
        agent    — Message sent by the support agent
        system   — System-generated message (e.g., session start)

    Stores the raw text plus a JSON snapshot of the AI analysis
    that was generated when this message was received.
    """

    __tablename__ = "messages"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
    )
    session_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("sessions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    role: Mapped[str] = mapped_column(
        SAEnum("customer", "agent", "system", name="message_role"),
        nullable=False,
    )
    content: Mapped[str] = mapped_column(Text, nullable=False)
    sequence_number: Mapped[int] = mapped_column(nullable=False, default=0)

    # AI Analysis snapshot (stored as JSON string)
    intent: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    emotion: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    sentiment_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    frustration_level: Mapped[Optional[int]] = mapped_column(nullable=True)
    escalation_risk: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    analysis_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Relationships
    session: Mapped["SessionModel"] = relationship(  # type: ignore[name-defined]
        "SessionModel",
        back_populates="messages",
    )

    def __repr__(self) -> str:
        preview = self.content[:40].replace("\n", " ")
        return f"<Message id={self.id!r} role={self.role!r} content={preview!r}>"
