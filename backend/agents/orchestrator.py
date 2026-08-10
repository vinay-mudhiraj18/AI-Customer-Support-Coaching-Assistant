"""
Agent Orchestrator.
Coordinates all AI agents in response to a WebSocket message event.
Runs agents concurrently where possible to minimize latency.
"""

import asyncio
from typing import Any, Callable, List, Optional

from loguru import logger

from agents.intent_sentiment_agent import IntentSentimentAgent
from agents.knowledge_agent import KnowledgeAgent
from agents.coaching_agent import CoachingAgent
from agents.escalation_agent import EscalationAgent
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

    Pipeline (runs concurrently):
        1. IntentSentimentAgent — always runs on customer messages
        2. KnowledgeAgent       — runs after intent is known
        3. CoachingAgent        — runs after intent + knowledge are ready
        4. EscalationAgent      — runs after intent is known

    Intent → (Knowledge ∥ Escalation) → Coaching
    """

    def __init__(self, retriever: KnowledgeRetriever) -> None:
        self._intent_agent = IntentSentimentAgent()
        self._knowledge_agent = KnowledgeAgent(retriever=retriever)
        self._coaching_agent = CoachingAgent()
        self._escalation_agent = EscalationAgent()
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

        # ── Step 1: Intent, Knowledge, Escalation run concurrently ──────────────────
        if status_callback:
            await status_callback("analyzing")

        intent_task = asyncio.create_task(
            self._intent_agent.analyze(
                customer_message=customer_message,
                conversation_history=conversation_history,
            )
        )
        knowledge_task = asyncio.create_task(
            self._knowledge_agent.retrieve_and_synthesize(
                customer_message=customer_message,
                topic=topic,
                top_k=settings.rag_top_k,
            )
        )
        escalation_task = asyncio.create_task(
            self._escalation_agent.assess(
                conversation_history=conversation_history,
                customer_message=customer_message,
                message_count=message_count,
            )
        )

        intent_result: IntentSentimentOutput
        knowledge_result: KnowledgeOutput
        escalation_result: EscalationOutput
        intent_result, knowledge_result, escalation_result = await asyncio.gather(
            intent_task, knowledge_task, escalation_task
        )

        # ── Step 3 & 4: Coaching and Simulator run concurrently ────────────────────────
        if status_callback:
            await status_callback("coaching")

        coaching_task = asyncio.create_task(
            self._coaching_agent.coach(
                conversation_history=conversation_history,
                customer_message=customer_message,
                intent=intent_result.intent,
                emotion=intent_result.emotion,
                frustration_level=intent_result.frustration_level,
                knowledge_output=knowledge_result,
                agent_last_message=agent_last_message,
            )
        )

        simulator_task = None
        if request_simulator and persona and topic:
            simulator_task = asyncio.create_task(
                self._simulator_agent.generate_message(
                    persona=persona,
                    topic=topic,
                    emotion_state=intent_result.emotion,
                    conversation_history=conversation_history,
                )
            )

        coaching_result: CoachingOutput = await coaching_task
        simulator_result: Optional[SimulatorOutput] = await simulator_task if simulator_task else None

        logger.info(
            "Orchestrator pipeline complete",
            session_id=session_id,
            intent=intent_result.intent,
            escalation_risk=escalation_result.escalation_risk,
            tone_score=coaching_result.tone_score,
        )

        return WebSocketOutgoing(
            session_id=session_id,
            message_id=message_id,
            intent_analysis=intent_result,
            knowledge_results=knowledge_result,
            coaching=coaching_result,
            escalation=escalation_result,
            simulator_message=simulator_result,
        )
