"""
Escalation Agent.
Calculates real-time escalation risk and recommends action.
"""

from loguru import logger

from prompts.escalation_prompt import build_escalation_prompt
from schemas.agent_schema import EscalationOutput
from services.grok_client import call_grok_structured


class EscalationAgent:
    """
    Monitors conversations for escalation signals and calculates risk score.

    Risk levels:
        low      (0.0 - 0.3): Normal conversation
        medium   (0.3 - 0.6): Monitor closely
        high     (0.6 - 0.8): Act now
        critical (0.8 - 1.0): Immediate escalation required
    """

    async def assess(
        self,
        conversation_history: str,
        customer_message: str,
        message_count: int,
    ) -> EscalationOutput:
        """
        Assess escalation risk for the current conversation state.

        Args:
            conversation_history: Full conversation so far.
            customer_message: Latest customer message.
            message_count: Total messages in the conversation.

        Returns:
            EscalationOutput with risk score, reasons, and recommended action.
        """
        logger.info(
            "EscalationAgent assessing risk",
            message_count=message_count,
        )

        system_prompt, user_prompt = build_escalation_prompt(
            conversation_history=conversation_history,
            customer_message=customer_message,
            message_count=message_count,
        )

        result = await call_grok_structured(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            schema_class=EscalationOutput,
            temperature=0.1,  # Deterministic — risk assessment must be consistent
            max_tokens=500,
        )

        logger.debug(
            "EscalationAgent result",
            risk=result.escalation_risk,
            level=result.risk_level,
            action=result.recommended_action,
            reasons=result.reasons,
        )
        return result
