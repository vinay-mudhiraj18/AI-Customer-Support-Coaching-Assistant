"""
Coaching Agent.
Provides real-time coaching suggestions, tone feedback, and response drafts.
"""

from loguru import logger

from prompts.coaching_prompt import build_coaching_prompt
from schemas.agent_schema import CoachingOutput, KnowledgeOutput
from services.grok_client import call_grok_structured


class CoachingAgent:
    """
    Real-time coaching assistant for support agents.

    Provides:
        - Suggested response ready to send
        - Communication tips
        - Tone feedback and score
        - Grammar/professionalism feedback
        - Empathy and professionalism ratings
        - Phrases to avoid
    """

    async def coach(
        self,
        conversation_history: str,
        customer_message: str,
        intent: str,
        emotion: str,
        frustration_level: int,
        knowledge_output: KnowledgeOutput,
        agent_last_message: str,
    ) -> CoachingOutput:
        """
        Generate real-time coaching for the support agent.

        Args:
            conversation_history: Full conversation so far.
            customer_message: The latest customer message.
            intent: Detected intent from Intent agent.
            emotion: Detected emotion from Intent agent.
            frustration_level: Frustration score (0-10).
            knowledge_output: Results from the Knowledge agent.
            agent_last_message: Agent's most recent message (for tone feedback).

        Returns:
            CoachingOutput with suggestions, tips, and feedback.
        """
        logger.info(
            "CoachingAgent generating coaching",
            intent=intent,
            emotion=emotion,
            frustration=frustration_level,
        )

        # Build knowledge context string for the prompt
        knowledge_context = ""
        if knowledge_output.snippets:
            knowledge_context = knowledge_output.context_summary or ""
            for snippet in knowledge_output.snippets[:3]:  # Top 3 snippets
                knowledge_context += f"\n\n[{snippet.source}]: {snippet.content[:400]}"

        system_prompt, user_prompt = build_coaching_prompt(
            conversation_history=conversation_history,
            customer_message=customer_message,
            intent=intent,
            emotion=emotion,
            frustration_level=frustration_level,
            knowledge_context=knowledge_context,
            agent_last_message=agent_last_message,
        )

        result = await call_grok_structured(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            schema_class=CoachingOutput,
            temperature=0.4,
            max_tokens=1000,
        )

        logger.debug(
            "CoachingAgent result",
            tone_score=result.tone_score,
            empathy=result.empathy_rating,
            tips_count=len(result.communication_tips),
        )
        return result
