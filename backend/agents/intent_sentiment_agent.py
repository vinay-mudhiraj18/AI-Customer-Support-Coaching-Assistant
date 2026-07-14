"""
Intent & Sentiment Agent.
Analyzes customer messages for intent, emotion, frustration, and sentiment trend.
"""

from loguru import logger

from prompts.intent_sentiment_prompt import build_intent_sentiment_prompt
from schemas.agent_schema import IntentSentimentOutput
from services.grok_client import call_grok_structured


class IntentSentimentAgent:
    """
    Real-time intent and sentiment analysis for customer messages.

    Outputs:
        - Primary intent classification
        - Emotion detection
        - Frustration level (0-10)
        - Sentiment score (-1.0 to +1.0)
        - Sentiment trend (improving/stable/declining)
        - Urgency level
    """

    async def analyze(
        self,
        customer_message: str,
        conversation_history: str,
    ) -> IntentSentimentOutput:
        """
        Analyze a customer message for intent and sentiment.

        Args:
            customer_message: The raw customer message to analyze.
            conversation_history: Formatted prior conversation for context.

        Returns:
            IntentSentimentOutput with full analysis.
        """
        logger.info(
            "IntentSentimentAgent analyzing message",
            message_preview=customer_message[:60],
        )

        system_prompt, user_prompt = build_intent_sentiment_prompt(
            customer_message=customer_message,
            conversation_history=conversation_history,
        )

        result = await call_grok_structured(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            schema_class=IntentSentimentOutput,
            temperature=0.1,  # Very low — analysis must be consistent
            max_tokens=500,
        )

        logger.debug(
            "IntentSentimentAgent result",
            intent=result.intent,
            emotion=result.emotion,
            frustration=result.frustration_level,
            sentiment=result.sentiment_score,
            trend=result.sentiment_trend,
        )
        return result
