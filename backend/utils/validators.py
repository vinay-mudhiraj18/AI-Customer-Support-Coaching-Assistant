"""
Input validation utilities for file uploads and API inputs.
"""

from pathlib import Path
from typing import List

from fastapi import UploadFile

from config.settings import get_settings
from core.exceptions import FileUploadException


def validate_uploaded_file(file: UploadFile) -> None:
    """
    Validate an uploaded file against allowed types and size limits.
    Raises FileUploadException on validation failure.
    """
    settings = get_settings()

    if not file.filename:
        raise FileUploadException("File must have a name.")

    extension = Path(file.filename).suffix.lstrip(".").lower()
    if extension not in settings.allowed_extensions:
        raise FileUploadException(
            f"File type '.{extension}' is not allowed. "
            f"Allowed types: {', '.join(settings.allowed_extensions)}"
        )


async def validate_file_size(file: UploadFile) -> bytes:
    """
    Read file contents and validate against max size limit.
    Returns the file bytes on success.
    Raises FileUploadException if too large.
    """
    settings = get_settings()

    contents = await file.read()
    if len(contents) > settings.max_file_size_bytes:
        raise FileUploadException(
            f"File size exceeds the {settings.max_file_size_mb}MB limit. "
            f"Received: {len(contents) / (1024 * 1024):.1f}MB"
        )

    # Reset file pointer for subsequent reads
    await file.seek(0)
    return contents


def validate_session_mode(mode: str) -> str:
    """Ensure session mode is one of the accepted values."""
    allowed = {"simulator", "manual", "replay"}
    if mode not in allowed:
        raise ValueError(f"Invalid session mode '{mode}'. Allowed: {allowed}")
    return mode
