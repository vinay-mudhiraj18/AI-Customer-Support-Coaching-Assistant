"""
Pydantic schemas for coaching report endpoints.
"""

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict


class ReportResponse(BaseModel):
    """Full coaching report returned from the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    session_id: str
    resolution_score: Optional[float]
    communication_score: Optional[float]
    empathy_score: Optional[float]
    professionalism_score: Optional[float]
    overall_score: Optional[float]
    summary: Optional[str]
    key_issues: Optional[List[str]]
    resolution_status: Optional[str]
    intent_timeline: Optional[List[Dict[str, Any]]]
    sentiment_journey: Optional[List[Dict[str, Any]]]
    escalation_timeline: Optional[List[Dict[str, Any]]]
    knowledge_usage: Optional[List[str]]
    coaching_recommendations: Optional[List[str]]
    total_messages: int
    session_duration_seconds: Optional[int]
    escalation_occurred: bool
    created_at: datetime
