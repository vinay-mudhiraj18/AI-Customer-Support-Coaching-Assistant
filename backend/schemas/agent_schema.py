"""
Pydantic schemas for AI agent inputs and outputs.
Each agent has its own strictly-typed response model.
These are the contracts between the orchestrator and the frontend.
"""

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


# ─── WebSocket Message Envelope ───────────────────────────────────────────────

class WebSocketIncoming(BaseModel):
    """Message received from the frontend over WebSocket."""

    session_id: str
    role: str = Field(..., description="'customer' or 'agent'")
    content: str = Field(..., min_length=1, max_length=4000)
    request_simulator: bool = Field(
        False, description="True if client wants AI to generate next customer message"
    )


class WebSocketOutgoing(BaseModel):
    """Combined AI analysis result sent back to the frontend."""

    session_id: str
    message_id: str
    intent_analysis: Optional["IntentSentimentOutput"] = None
    knowledge_results: Optional["KnowledgeOutput"] = None
    coaching: Optional["CoachingOutput"] = None
    escalation: Optional["EscalationOutput"] = None
    simulator_message: Optional["SimulatorOutput"] = None
    error: Optional[str] = None


# ─── Intent & Sentiment Agent ─────────────────────────────────────────────────

class SentimentTrend(str):
    IMPROVING = "improving"
    DECLINING = "declining"
    STABLE = "stable"


class IntentSentimentOutput(BaseModel):
    """Output schema for the Intent & Sentiment Agent."""

    intent: str = Field(..., description="Primary intent of the customer message")
    secondary_intent: Optional[str] = Field(None)
    emotion: str = Field(..., description="Detected emotion (e.g., frustrated, happy)")
    frustration_level: int = Field(
        ..., ge=0, le=10, description="Frustration level 0-10"
    )
    sentiment_score: float = Field(
        ..., ge=-1.0, le=1.0, description="Sentiment from -1 (negative) to +1 (positive)"
    )
    sentiment_label: str = Field(..., description="positive / neutral / negative")
    sentiment_trend: str = Field(
        ..., description="improving / stable / declining"
    )
    key_phrases: List[str] = Field(default_factory=list)
    urgency: str = Field(..., description="low / medium / high / critical")
    confidence: float = Field(..., ge=0.0, le=1.0)


# ─── Knowledge Agent ──────────────────────────────────────────────────────────

class KnowledgeSnippet(BaseModel):
    """A single retrieved knowledge chunk."""

    content: str
    source: str
    document_title: str = Field(..., description="Human-readable title of the document")
    relevance_score: float = Field(..., ge=0.0, le=1.0)
    category: str = Field(..., description="faq / policy / troubleshooting / guide")
    retrieval_reason: str = Field(..., description="Brief explanation of why this document was retrieved")
    relevant_section_summary: str = Field(..., description="Highlight or summary of the most relevant section used for coaching")


class KnowledgeOutput(BaseModel):
    """Output schema for the Knowledge Recommendation Agent."""

    query_used: str
    snippets: List[KnowledgeSnippet] = Field(default_factory=list)
    total_retrieved: int = 0
    context_summary: Optional[str] = None


# ─── Coaching Agent ───────────────────────────────────────────────────────────

class CoachingOutput(BaseModel):
    """Output schema for the Coaching Agent."""

    suggested_response: str = Field(..., description="Best response for the agent to send")
    communication_tips: List[str] = Field(default_factory=list)
    tone_feedback: str = Field(..., description="Feedback on the agent's last message tone")
    tone_score: float = Field(..., ge=0.0, le=10.0)
    grammar_issues: List[str] = Field(default_factory=list)
    empathy_rating: str = Field(..., description="low / medium / high")
    professionalism_rating: str = Field(..., description="low / medium / high")
    do_nots: List[str] = Field(default_factory=list, description="What to avoid saying")
    next_best_action: str = Field(..., description="Next best action for the agent to take")


# ─── Escalation Agent ─────────────────────────────────────────────────────────

class EscalationOutput(BaseModel):
    """Output schema for the Escalation Agent."""

    escalation_risk: float = Field(
        ..., ge=0.0, le=1.0, description="Probability 0.0–1.0"
    )
    risk_level: str = Field(..., description="low / medium / high / critical")
    reasons: List[str] = Field(default_factory=list)
    recommended_action: str = Field(
        ..., description="continue / monitor / escalate / transfer_to_manager"
    )
    escalation_triggers: List[str] = Field(default_factory=list)
    time_to_escalation_estimate: Optional[str] = None


# ─── Unified Agent ────────────────────────────────────────────────────────────

class UnifiedCoachingOutput(BaseModel):
    """Output schema for the Unified Agent combining Intent, Escalation, and Coaching."""
    
    # Intent/Sentiment Fields
    intent: str = Field(..., description="Primary intent of the customer message")
    secondary_intent: Optional[str] = Field(None)
    emotion: str = Field(..., description="Detected emotion (e.g., frustrated, happy)")
    frustration_level: int = Field(..., ge=0, le=10, description="Frustration level 0-10")
    sentiment_score: float = Field(..., ge=-1.0, le=1.0, description="Sentiment from -1 (negative) to +1 (positive)")
    sentiment_label: str = Field(..., description="positive / neutral / negative")
    sentiment_trend: str = Field(..., description="improving / stable / declining")
    key_phrases: List[str] = Field(default_factory=list)
    urgency: str = Field(..., description="low / medium / high / critical")
    confidence: float = Field(..., ge=0.0, le=1.0)
    
    # Escalation Fields
    escalation_risk: float = Field(..., ge=0.0, le=1.0, description="Probability 0.0–1.0")
    risk_level: str = Field(..., description="low / medium / high / critical")
    reasons: List[str] = Field(default_factory=list)
    recommended_action: str = Field(..., description="continue / monitor / escalate / transfer_to_manager")
    escalation_triggers: List[str] = Field(default_factory=list)
    time_to_escalation_estimate: Optional[str] = None
    
    # Coaching Fields
    suggested_response: str = Field(..., description="Best response for the agent to send")
    communication_tips: List[str] = Field(default_factory=list)
    tone_feedback: str = Field(..., description="Feedback on the agent's last message tone")
    tone_score: float = Field(..., ge=0.0, le=10.0)
    grammar_issues: List[str] = Field(default_factory=list)
    empathy_rating: str = Field(..., description="low / medium / high")
    professionalism_rating: str = Field(..., description="low / medium / high")
    do_nots: List[str] = Field(default_factory=list, description="What to avoid saying")
    next_best_action: str = Field(..., description="Next best action for the agent to take")


# ─── Simulator Agent ──────────────────────────────────────────────────────────

class SimulatorOutput(BaseModel):
    """Output schema for the Customer Simulator Agent."""

    message: str = Field(..., description="Simulated customer message")
    persona: str
    emotion_state: str
    is_resolved: bool = Field(
        ..., description="Set to true ONLY if the issue is fully resolved to your satisfaction, else false."
    )
    satisfaction_level: int = Field(..., ge=1, le=10)


# ─── Summary Agent ────────────────────────────────────────────────────────────

class SentimentDataPoint(BaseModel):
    message_index: int
    sentiment_score: float
    emotion: str
    role: str


class IntentDataPoint(BaseModel):
    message_index: int
    intent: str
    timestamp: str


class SummaryOutput(BaseModel):
    """Output schema for the Summary Agent — the full coaching report."""

    session_summary: str
    key_issues: List[str]
    resolution_status: str = Field(
        ..., description="resolved / partially_resolved / unresolved / escalated"
    )
    resolution_score: float = Field(..., ge=0.0, le=100.0)
    communication_score: float = Field(..., ge=0.0, le=100.0)
    empathy_score: float = Field(..., ge=0.0, le=100.0)
    professionalism_score: float = Field(..., ge=0.0, le=100.0)
    overall_score: float = Field(..., ge=0.0, le=100.0)
    sentiment_journey: List[SentimentDataPoint]
    intent_timeline: List[IntentDataPoint]
    escalation_occurred: bool
    coaching_recommendations: List[str]
    strengths: List[str]
    areas_for_improvement: List[str]
    knowledge_articles_used: List[str]


# Allow forward references
WebSocketOutgoing.model_rebuild()
