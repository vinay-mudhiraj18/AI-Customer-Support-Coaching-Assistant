"""
Customer Simulator Agent.
Generates realistic customer messages based on persona, topic, and conversation state.
"""

from loguru import logger

from prompts.simulator_prompt import build_simulator_prompt
from schemas.agent_schema import SimulatorOutput
from services.grok_client import call_grok_structured


class SimulatorAgent:
    """
    Simulates a customer in a live support conversation.
    Used in Simulator Mode where the AI plays the customer role.
    """

    async def generate_message(
        self,
        persona: str,
        difficulty: str,
        topic: str,
        emotion_state: str,
        conversation_history: str,
    ) -> SimulatorOutput:
        """
        Generate the next customer message based on context.

        Args:
            persona: Customer persona type (angry, confused, etc.)
            difficulty: Simulator difficulty level (Easy, Medium, Hard)
            topic: The support topic/issue
            emotion_state: Current emotional state of the customer
            conversation_history: Formatted string of prior messages

        Returns:
            SimulatorOutput with the generated message and metadata
        """
        logger.info(
            "SimulatorAgent generating message",
            persona=persona,
            difficulty=difficulty,
            topic=topic,
            emotion_state=emotion_state,
        )

        system_prompt, user_prompt = build_simulator_prompt(
            persona=persona,
            difficulty=difficulty,
            topic=topic,
            emotion_state=emotion_state,
            conversation_history=conversation_history,
        )

        result = await call_grok_structured(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            schema_class=SimulatorOutput,
            temperature=0.4,  # Lowered to prevent inventing new issues to keep chat alive
            max_tokens=300,
        )

        logger.debug(
            "SimulatorAgent result",
            message_preview=result.message[:60],
            emotion=result.emotion_state,
            satisfaction=result.satisfaction_level,
        )
        return result
