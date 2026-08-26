"""
Report Service — generates and persists post-session coaching reports.
"""

import json
from typing import List, Optional

from loguru import logger
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from agents.summary_agent import SummaryAgent
from core.exceptions import SessionNotFoundException, ReportNotFoundException
from models.message_model import MessageModel
from models.report_model import ReportModel
from models.session_model import SessionModel
from schemas.agent_schema import SummaryOutput
from utils.helpers import safe_json_dumps, safe_json_loads


class ReportService:
    """Handles report generation and retrieval."""

    def __init__(self, db: AsyncSession) -> None:
        self._db = db
        self._summary_agent = SummaryAgent()

    async def generate_report(self, session_id: str, user_id: str) -> ReportModel:
        """
        Generate and persist the coaching report for a session.

        Args:
            session_id: The session to generate a report for.

        Returns:
            Persisted ReportModel.
        """
        # Load session
        session_result = await self._db.execute(
            select(SessionModel).where(SessionModel.id == session_id, SessionModel.user_id == user_id)
        )
        session = session_result.scalar_one_or_none()
        if not session:
            raise SessionNotFoundException(session_id)

        # Load all messages
        msg_result = await self._db.execute(
            select(MessageModel)
            .where(MessageModel.session_id == session_id)
            .order_by(MessageModel.sequence_number)
        )
        messages = list(msg_result.scalars().all())

        if not messages:
            logger.warning("No messages found for report generation", session_id=session_id)

        # Calculate duration
        duration_seconds = None
        if session.closed_at and session.created_at:
            delta = session.closed_at - session.created_at
            duration_seconds = int(delta.total_seconds())

        # Build metadata for the summary agent
        session_metadata = {
            "session_id": session_id,
            "mode": session.mode,
            "agent_name": session.agent_name or "Unknown Agent",
            "customer_persona": session.customer_persona or "unknown",
            "topic": session.topic or "General support",
            "message_count": len(messages),
            "duration": f"{duration_seconds}s" if duration_seconds else "unknown",
        }

        # Run Summary Agent
        logger.info("Generating coaching report", session_id=session_id)
        summary: SummaryOutput = await self._summary_agent.generate_report(
            messages=messages,
            session_metadata=session_metadata,
        )

        # Check if report already exists (re-generation case)
        existing_result = await self._db.execute(
            select(ReportModel).where(ReportModel.session_id == session_id)
        )
        report = existing_result.scalar_one_or_none()

        if report is None:
            report = ReportModel(session_id=session_id)
            self._db.add(report)

        # Persist report data
        report.resolution_score = summary.resolution_score
        report.communication_score = summary.communication_score
        report.empathy_score = summary.empathy_score
        report.professionalism_score = summary.professionalism_score
        report.overall_score = summary.overall_score
        report.summary = summary.session_summary
        report.key_issues = safe_json_dumps(summary.key_issues)
        report.resolution_status = summary.resolution_status
        report.intent_timeline_json = safe_json_dumps(
            [dp.model_dump() for dp in summary.intent_timeline]
        )
        report.sentiment_journey_json = safe_json_dumps(
            [dp.model_dump() for dp in summary.sentiment_journey]
        )
        report.coaching_recommendations_json = safe_json_dumps(summary.coaching_recommendations)
        report.knowledge_usage_json = safe_json_dumps(summary.knowledge_articles_used)
        report.full_report_json = safe_json_dumps(summary.model_dump())
        report.total_messages = len(messages)
        report.session_duration_seconds = duration_seconds
        report.escalation_occurred = summary.escalation_occurred

        await self._db.flush()

        logger.success(
            "Coaching report generated",
            session_id=session_id,
            overall_score=summary.overall_score,
            resolution_status=summary.resolution_status,
        )
        return report

    async def get_report(self, session_id: str, user_id: str) -> ReportModel:
        """Retrieve an existing report by session ID."""
        result = await self._db.execute(
            select(ReportModel)
            .join(SessionModel)
            .where(ReportModel.session_id == session_id, SessionModel.user_id == user_id)
        )
        report = result.scalar_one_or_none()
        if not report:
            raise ReportNotFoundException(session_id)
        return report

    async def get_analytics(self, user_id: str) -> dict:
        """Aggregate metrics across all reports for the dashboard for a specific user."""
        result = await self._db.execute(
            select(ReportModel)
            .join(SessionModel)
            .where(SessionModel.user_id == user_id)
        )
        reports = result.scalars().all()
        
        total_sessions = len(reports)
        if total_sessions == 0:
            return {
                "total_sessions": 0,
                "average_overall_score": 0.0,
                "average_resolution_score": 0.0,
                "average_communication_score": 0.0,
                "average_empathy_score": 0.0,
                "average_professionalism_score": 0.0,
                "escalation_rate": 0.0,
                "average_duration_seconds": 0,
                "intents_distribution": {},
                "score_trend": []
            }
            
        avg = lambda items: sum(items) / len(items) if items else 0.0
        
        overall = avg([r.overall_score for r in reports if r.overall_score is not None])
        resolution = avg([r.resolution_score for r in reports if r.resolution_score is not None])
        communication = avg([r.communication_score for r in reports if r.communication_score is not None])
        empathy = avg([r.empathy_score for r in reports if r.empathy_score is not None])
        professionalism = avg([r.professionalism_score for r in reports if r.professionalism_score is not None])
        
        escalated_count = sum(1 for r in reports if r.escalation_occurred)
        escalation_rate = (escalated_count / total_sessions) * 100
        
        durations = [r.session_duration_seconds for r in reports if r.session_duration_seconds]
        avg_duration = sum(durations) / len(durations) if durations else 0
        
        intents_distribution = {}
        reports_sorted = sorted(reports, key=lambda r: r.created_at)
        score_trend = []
        
        for r in reports_sorted:
            intents = safe_json_loads(r.intent_timeline_json, [])
            for pt in intents:
                intent_name = pt.get("intent", "unknown")
                intents_distribution[intent_name] = intents_distribution.get(intent_name, 0) + 1
            
            score_trend.append({
                "date": r.created_at.strftime("%Y-%m-%d %H:%M"),
                "score": r.overall_score or 0
            })
            
        return {
            "total_sessions": total_sessions,
            "average_overall_score": overall,
            "average_resolution_score": resolution,
            "average_communication_score": communication,
            "average_empathy_score": empathy,
            "average_professionalism_score": professionalism,
            "escalation_rate": escalation_rate,
            "average_duration_seconds": int(avg_duration),
            "intents_distribution": intents_distribution,
            "score_trend": score_trend
        }

    def _format_report_response(self, report: ReportModel) -> dict:
        """Convert ReportModel to a fully parsed dict for the API response."""
        return {
            "id": report.id,
            "session_id": report.session_id,
            "resolution_score": report.resolution_score,
            "communication_score": report.communication_score,
            "empathy_score": report.empathy_score,
            "professionalism_score": report.professionalism_score,
            "overall_score": report.overall_score,
            "summary": report.summary,
            "key_issues": safe_json_loads(report.key_issues, []),
            "resolution_status": report.resolution_status,
            "intent_timeline": safe_json_loads(report.intent_timeline_json, []),
            "sentiment_journey": safe_json_loads(report.sentiment_journey_json, []),
            "coaching_recommendations": safe_json_loads(report.coaching_recommendations_json, []),
            "knowledge_usage": safe_json_loads(report.knowledge_usage_json, []),
            "total_messages": report.total_messages,
            "session_duration_seconds": report.session_duration_seconds,
            "escalation_occurred": report.escalation_occurred,
            "created_at": report.created_at.isoformat(),
        }
