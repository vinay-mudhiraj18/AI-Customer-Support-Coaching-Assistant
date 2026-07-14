"""
Report Generator.
Formats SummaryOutput into structured report data for the frontend charts.
"""

from typing import Any, Dict, List

from schemas.agent_schema import SummaryOutput


def build_chart_data(summary: SummaryOutput) -> Dict[str, Any]:
    """
    Transform SummaryOutput into chart-ready data structures for the frontend.

    Returns a dict with all chart data arrays needed by the ReportPage.
    """
    return {
        "scores_radar": {
            "labels": ["Resolution", "Communication", "Empathy", "Professionalism"],
            "values": [
                summary.resolution_score,
                summary.communication_score,
                summary.empathy_score,
                summary.professionalism_score,
            ],
        },
        "sentiment_line": {
            "labels": [f"Msg {p.message_index + 1}" for p in summary.sentiment_journey],
            "values": [p.sentiment_score for p in summary.sentiment_journey],
            "emotions": [p.emotion for p in summary.sentiment_journey],
        },
        "intent_distribution": _count_intents(summary.intent_timeline),
        "escalation_occurred": summary.escalation_occurred,
        "overall_score": summary.overall_score,
        "resolution_status": summary.resolution_status,
        "total_messages": len(summary.sentiment_journey),
    }


def _count_intents(timeline: list) -> Dict[str, int]:
    """Count frequency of each intent in the timeline."""
    counts: Dict[str, int] = {}
    for point in timeline:
        intent = point.intent if hasattr(point, "intent") else point.get("intent", "unknown")
        counts[intent] = counts.get(intent, 0) + 1
    return counts


def format_score_label(score: float) -> str:
    """Convert a 0-10 score to a letter grade label."""
    if score >= 9.0:
        return "A+"
    elif score >= 8.0:
        return "A"
    elif score >= 7.0:
        return "B"
    elif score >= 6.0:
        return "C"
    elif score >= 5.0:
        return "D"
    else:
        return "F"


def get_score_color(score: float) -> str:
    """Return a Tailwind color class based on score."""
    if score >= 8.0:
        return "text-emerald-400"
    elif score >= 6.0:
        return "text-yellow-400"
    else:
        return "text-red-400"
