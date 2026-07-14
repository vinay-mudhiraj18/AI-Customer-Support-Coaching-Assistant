"""
Pydantic schemas for session endpoints.
Separates request/response contracts from ORM models.
"""

from datetime import datetime
from typing import Optional
from enum import Enum

from pydantic import BaseModel, Field, ConfigDict


class SessionMode(str, Enum):
    SIMULATOR = "simulator"
    MANUAL = "manual"
    REPLAY = "replay"


class SessionStatus(str, Enum):
    ACTIVE = "active"
    CLOSED = "closed"
    PAUSED = "paused"


class CustomerPersona(str, Enum):
    CALM = "calm"
    CONFUSED = "confused"
    IMPATIENT = "impatient"
    FRUSTRATED = "frustrated"
    ANGRY = "angry"
    BUSINESS_CUSTOMER = "business_customer"


# ─── Request Schemas ──────────────────────────────────────────────────────────

class SessionCreateRequest(BaseModel):
    """Payload for creating a new coaching session."""

    mode: SessionMode = Field(..., description="Session mode")
    agent_name: Optional[str] = Field(
        None, min_length=1, max_length=100, description="Support agent's name"
    )
    customer_persona: Optional[CustomerPersona] = Field(
        None, description="Customer persona for simulator mode"
    )
    difficulty: Optional[str] = Field(
        "Medium", description="Simulation difficulty level"
    )
    topic: Optional[str] = Field(
        None, max_length=255, description="Topic or issue category"
    )
    title: Optional[str] = Field(None, max_length=255, description="Session title")


class SessionUpdateRequest(BaseModel):
    """Payload for updating session metadata."""

    status: Optional[SessionStatus] = None
    title: Optional[str] = Field(None, max_length=255)
    agent_name: Optional[str] = Field(None, max_length=100)
    topic: Optional[str] = Field(None, max_length=255)
    customer_persona: Optional[CustomerPersona] = None
    difficulty: Optional[str] = Field(None, description="Simulation difficulty level")


# ─── Response Schemas ─────────────────────────────────────────────────────────

class SessionResponse(BaseModel):
    """Session data returned from the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    mode: str
    status: str
    title: Optional[str]
    agent_name: Optional[str]
    customer_persona: Optional[str]
    topic: Optional[str]
    metadata_json: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    closed_at: Optional[datetime]


class SessionListResponse(BaseModel):
    """Paginated list of sessions."""

    total: int
    sessions: list[SessionResponse]


class TranscriptMessage(BaseModel):
    role: str = Field(..., description="'customer' or 'agent'")
    content: str = Field(...)


class ReplayTranscriptRequest(BaseModel):
    messages: list[TranscriptMessage]
