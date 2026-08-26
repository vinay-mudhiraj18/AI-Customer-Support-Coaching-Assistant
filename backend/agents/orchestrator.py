"""
Agent Orchestrator.
Coordinates all AI agents in response to a WebSocket message event.
Runs agents concurrently where possible to minimize latency.
"""

import asyncio
from typing import Any, Callable, List, Optional

from loguru import logger

from agents.unified_agent import UnifiedAgent
from agents.knowledge_agent import KnowledgeAgent
from agents.simulator_agent import SimulatorAgent
from models.message_model import MessageModel
from rag.retriever import KnowledgeRetriever
from schemas.agent_schema import (
    CoachingOutput,
    EscalationOutput,
    IntentSentimentOutput,
    KnowledgeOutput,
    SimulatorOutput,
    WebSocketOutgoing,
)
from config.settings import get_settings

settings = get_settings()


def _format_history(messages: List[MessageModel], limit: int = 10) -> str:
    """
    Format the last N messages into a readable conversation string.
    Limits context window to avoid token overflow.
    """
    recent = messages[-limit:]
    lines = [f"{m.role.upper()}: {m.content}" for m in recent]
    return "\n".join(lines)


def _get_last_agent_message(messages: List[MessageModel]) -> str:
    """Return the most recent agent message content, or empty string."""
    for msg in reversed(messages):
        if msg.role == "agent":
            return msg.content
    return ""


class AgentOrchestrator:
    """
    Coordinates all AI agents for a single conversation turn.

    Pipeline (runs concurrently where possible):
        1. KnowledgeAgent       — local vector search (near instant)
        2. UnifiedAgent         — Single LLM call for intent, escalation, and coaching
        3. SimulatorAgent       — LLM call if requested (runs concurrently with UnifiedAgent)

    Knowledge → (UnifiedAgent ∥ SimulatorAgent)
    """

    def __init__(self, retriever: KnowledgeRetriever) -> None:
        self._unified_agent = UnifiedAgent()
        self._knowledge_agent = KnowledgeAgent(retriever=retriever)
        self._simulator_agent = SimulatorAgent()

    async def process_customer_message(
        self,
        session_id: str,
        message_id: str,
        customer_message: str,
        all_messages: List[MessageModel],
        request_simulator: bool = False,
        persona: Optional[str] = None,
        topic: Optional[str] = None,
        status_callback: Optional[Callable[[str], Any]] = None,
    ) -> WebSocketOutgoing:
        """
        Run the full agent pipeline for a customer message.

        Args:
            session_id: The active session ID.
            message_id: The persisted message ID for this turn.
            customer_message: The raw customer message text.
            all_messages: All messages in the session so far.
            request_simulator: Whether to also generate the next customer message.
            persona: Customer persona (simulator mode).
            topic: Conversation topic.
            status_callback: Optional callback to notify stage updates.

        Returns:
            WebSocketOutgoing with all agent results combined.
        """
        logger.info(
            "Orchestrator processing customer message",
            session_id=session_id,
            message_preview=customer_message[:60],
        )

        conversation_history = _format_history(all_messages)
        agent_last_message = _get_last_agent_message(all_messages)
        message_count = len(all_messages)

        # ── Step 1: Fast Knowledge Retrieval ──────────────────────────────────────────
        if status_callback:
            await status_callback("analyzing")

        knowledge_result = await self._knowledge_agent.retrieve_and_synthesize(
            customer_message=customer_message,
            topic=topic,
            top_k=settings.rag_top_k,
        )

        # ── Step 2: Unified LLM Analysis and Simulation (Concurrent) ────────────────
        if status_callback:
            await status_callback("coaching")

        unified_task = asyncio.create_task(
            self._unified_agent.analyze_and_coach(
                conversation_history=conversation_history,
                customer_message=customer_message,
                knowledge_output=knowledge_result,
                agent_last_message=agent_last_message,
                message_count=message_count,
            )
        )

        simulator_task = None
        if request_simulator and persona and topic:
            # We don't have intent emotion yet, so we just use "neutral" or guess based on history
            simulator_task = asyncio.create_task(
                self._simulator_agent.generate_message(
                    persona=persona,
                    topic=topic,
                    emotion_state="neutral", 
                    conversation_history=conversation_history,
                )
            )

        unified_result = await unified_task
        simulator_result: Optional[SimulatorOutput] = await simulator_task if simulator_task else None

        logger.info(
            "Orchestrator pipeline complete",
            session_id=session_id,
            intent=unified_result.intent,
            escalation_risk=unified_result.escalation_risk,
            tone_score=unified_result.tone_score,
        )
        
        # ── Step 3: Map Unified Output back to legacy schemas for Frontend ──────────
        intent_analysis = IntentSentimentOutput(
            intent=unified_result.intent,
            secondary_intent=unified_result.secondary_intent,
            emotion=unified_result.emotion,
            frustration_level=unified_result.frustration_level,
            sentiment_score=unified_result.sentiment_score,
            sentiment_label=unified_result.sentiment_label,
            sentiment_trend=unified_result.sentiment_trend,
            key_phrases=unified_result.key_phrases,
            urgency=unified_result.urgency,
            confidence=unified_result.confidence,
        )
        
        escalation = EscalationOutput(
            escalation_risk=unified_result.escalation_risk,
            risk_level=unified_result.risk_level,
            reasons=unified_result.reasons,
            recommended_action=unified_result.recommended_action,
            escalation_triggers=unified_result.escalation_triggers,
            time_to_escalation_estimate=unified_result.time_to_escalation_estimate,
        )
        
        coaching = CoachingOutput(
            suggested_response=unified_result.suggested_response,
            communication_tips=unified_result.communication_tips,
            tone_feedback=unified_result.tone_feedback,
            tone_score=unified_result.tone_score,
            grammar_issues=unified_result.grammar_issues,
            empathy_rating=unified_result.empathy_rating,
            professionalism_rating=unified_result.professionalism_rating,
            do_nots=unified_result.do_nots,
            next_best_action=unified_result.next_best_action,
        )

        return WebSocketOutgoing(
            session_id=session_id,
            message_id=message_id,
            intent_analysis=intent_analysis,
            knowledge_results=knowledge_result,
            coaching=coaching,
            escalation=escalation,
            simulator_message=simulator_result,
        )
