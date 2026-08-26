"""
Reports REST Router.
Generate and retrieve post-session coaching reports.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from core.dependencies import get_db, get_current_user
from models.user_model import UserModel
from services.report_service import ReportService

router = APIRouter(prefix="/reports")


@router.post("/{session_id}/generate", status_code=status.HTTP_201_CREATED)
async def generate_report(
    session_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user),
) -> dict:
    """Generate the coaching report for a completed session."""
    service = ReportService(db)
    report = await service.generate_report(session_id, current_user.id)
    return service._format_report_response(report)


@router.get("/analytics")
async def get_analytics(
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user),
) -> dict:
    """Get aggregated performance analytics."""
    service = ReportService(db)
    return await service.get_analytics(current_user.id)


@router.get("/{session_id}")
async def get_report(
    session_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user),
) -> dict:
    """Get the existing coaching report for a session."""
    service = ReportService(db)
    report = await service.get_report(session_id, current_user.id)
    return service._format_report_response(report)
