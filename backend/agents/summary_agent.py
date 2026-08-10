"""
Summary Agent.
Generates the complete post-session coaching report.
"""

import json
from typing import List

from loguru import logger

from models.message_model import MessageModel
from prompts.summary_prompt import build_summary_prompt
from schemas.agent_schema import SummaryOutput
from services.grok_client import call_grok_structured
from utils.helpers import safe_json_loads


class SummaryAgent:
    """
    Generates comprehensive post-session coaching reports.

    Analyzes the entire conversation transcript and per-message AI analysis
    to produce scores, timelines, and actionable coaching recommendations.
    """

    async def generate_report(
        self,
        messages: List[MessageModel],
        session_metadata: dict,
    ) -> SummaryOutput:
        """
        Generate the complete coaching report for a session.

        Args:
            messages: All messages in the session (ordered by sequence).
            session_metadata: Dict with mode, agent_name, customer_persona, topic, etc.

        Returns:
            SummaryOutput with all report data.
        """
        logger.info(
            "SummaryAgent generating report",
            session_id=session_metadata.get("session_id"),
            message_count=len(messages),
        )

        # Build formatted transcript
        transcript = self._format_transcript(messages)

        # Build analysis snapshots string
        analysis_snapshots = self._format_analysis_snapshots(messages)

        # Add computed metadata
        session_metadata["message_count"] = len(messages)

        system_prompt, user_prompt = build_summary_prompt(
            conversation_transcript=transcript,
            session_metadata=session_metadata,
            analysis_snapshots=analysis_snapshots,
        )

        result = await call_grok_structured(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            schema_class=SummaryOutput,
            temperature=0.2,
            max_tokens=2000,
        )

        logger.info(
            "SummaryAgent report generated",
            overall_score=result.overall_score,
            resolution_status=result.resolution_status,
            recommendations_count=len(result.coaching_recommendations),
        )
        return result

    @staticmethod
    def _format_transcript(messages: List[MessageModel]) -> str:
        """Format messages into a readable transcript string."""
        lines = []
        for msg in messages:
            role_label = msg.role.upper()
            lines.append(f"[{role_label}]: {msg.content}")
        return "\n".join(lines) if lines else "No messages."

    @staticmethod
    def _format_analysis_snapshots(messages: List[MessageModel]) -> str:
        """
        Format per-message AI analysis into a readable snapshot string.
        Only includes messages that have analysis data.
        """
        snapshots = []
        for i, msg in enumerate(messages):
            if msg.role == "customer" and msg.intent:
                timestamp = msg.created_at.isoformat() if msg.created_at else "unknown"
                snapshot = (
                    f"Message {i + 1} ({msg.role}) at {timestamp}: "
                    f"intent={msg.intent}, emotion={msg.emotion}, "
                    f"frustration={msg.frustration_level}/10, "
                    f"sentiment={msg.sentiment_score:.2f}, "
                    f"escalation_risk={msg.escalation_risk:.2f}"
                )
                snapshots.append(snapshot)
        return "\n".join(snapshots) if snapshots else "No analysis data."
