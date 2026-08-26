"""
Unified Coaching Agent.
Combines Intent, Sentiment, Escalation, and Coaching into a single LLM call.
"""

from loguru import logger

from prompts.unified_prompt import build_unified_prompt
from schemas.agent_schema import UnifiedCoachingOutput, KnowledgeOutput
from services.grok_client import call_grok_structured


class UnifiedAgent:
    """
    Unified AI Agent that performs all customer message analysis and coaching
    generation in a single network request to drastically reduce latency.
    """

    async def analyze_and_coach(
        self,
        conversation_history: str,
        customer_message: str,
        knowledge_output: KnowledgeOutput,
        agent_last_message: str,
        message_count: int,
    ) -> UnifiedCoachingOutput:
        """
        Generate comprehensive coaching output.

        Args:
            conversation_history: Full conversation so far.
            customer_message: The latest customer message.
            knowledge_output: Results from the Knowledge agent.
            agent_last_message: Agent's most recent message.
            message_count: Total messages in the conversation.

        Returns:
            UnifiedCoachingOutput containing all required fields.
        """
        logger.info(
            "UnifiedAgent analyzing message",
            message_count=message_count,
            preview=customer_message[:60]
        )

        # Build knowledge context string
        knowledge_context = ""
        if knowledge_output.snippets:
            knowledge_context = knowledge_output.context_summary or ""
            for snippet in knowledge_output.snippets[:3]:
                knowledge_context += f"\n\n[{snippet.source}]: {snippet.content[:400]}"

        system_prompt, user_prompt = build_unified_prompt(
            conversation_history=conversation_history,
            customer_message=customer_message,
            knowledge_context=knowledge_context,
            agent_last_message=agent_last_message,
            message_count=message_count,
        )

        result = await call_grok_structured(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            schema_class=UnifiedCoachingOutput,
            temperature=0.2, # Low temperature for reliable schema structure
            max_tokens=1500, # Allow enough tokens for all 3 tasks
        )

        logger.debug(
            "UnifiedAgent result generated",
            intent=result.intent,
            escalation_risk=result.escalation_risk,
            tone_score=result.tone_score,
        )
        return result
