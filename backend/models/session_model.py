"""
ORM model for coaching sessions.
Each session represents one live support interaction.
"""

import uuid
from datetime import datetime
from typing import List, Optional

from sqlalchemy import String, Text, DateTime, ForeignKey, Enum as SAEnum, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database.base import Base


class SessionModel(Base):
    """
    Represents a customer support coaching session.

    Modes:
        simulator — AI plays the customer role
        manual    — User pastes customer messages
        replay    — Re-runs a historical conversation
    """

    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
    )
    mode: Mapped[str] = mapped_column(
        SAEnum("simulator", "manual", "replay", name="session_mode"),
        nullable=False,
    )
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    status: Mapped[str] = mapped_column(
        SAEnum("active", "closed", "paused", name="session_status"),
        nullable=False,
        default="active",
    )
    title: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    agent_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    customer_persona: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    topic: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    metadata_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
    closed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Relationships
    messages: Mapped[List["MessageModel"]] = relationship(  # type: ignore[name-defined]
        "MessageModel",
        back_populates="session",
        cascade="all, delete-orphan",
        order_by="MessageModel.created_at",
    )
    report: Mapped[Optional["ReportModel"]] = relationship(  # type: ignore[name-defined]
        "ReportModel",
        back_populates="session",
        uselist=False,
        cascade="all, delete-orphan",
    )
    user: Mapped["UserModel"] = relationship(  # type: ignore[name-defined]
        "UserModel"
    )

    def __repr__(self) -> str:
        return f"<Session id={self.id!r} mode={self.mode!r} status={self.status!r}>"
