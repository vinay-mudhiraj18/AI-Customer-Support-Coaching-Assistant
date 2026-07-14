"""
Pydantic schemas for message endpoints.
"""

from datetime import datetime
from typing import Optional
from enum import Enum

from pydantic import BaseModel, Field, ConfigDict


class MessageRole(str, Enum):
    CUSTOMER = "customer"
    AGENT = "agent"
    SYSTEM = "system"


# ─── Request Schemas ──────────────────────────────────────────────────────────

class MessageCreateRequest(BaseModel):
    """Payload for adding a message to a session."""

    role: MessageRole = Field(..., description="Who sent the message")
    content: str = Field(..., min_length=1, max_length=4000, description="Message text")


# ─── Response Schemas ─────────────────────────────────────────────────────────

class MessageResponse(BaseModel):
    """Message data returned from the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    session_id: str
    role: str
    content: str
    sequence_number: int
    intent: Optional[str]
    emotion: Optional[str]
    sentiment_score: Optional[float]
    frustration_level: Optional[int]
    escalation_risk: Optional[float]
    created_at: datetime


class MessageListResponse(BaseModel):
    """List of messages for a session."""

    session_id: str
    total: int
    messages: list[MessageResponse]
