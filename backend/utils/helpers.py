"""
General-purpose utility functions.
"""

import json
import re
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, Optional


def generate_uuid() -> str:
    """Generate a new UUID4 string."""
    return str(uuid.uuid4())


def utc_now() -> datetime:
    """Return current UTC datetime (timezone-aware)."""
    return datetime.now(tz=timezone.utc)


def safe_json_loads(value: Optional[str], default: Any = None) -> Any:
    """
    Parse a JSON string, returning default on failure.
    Avoids try/except boilerplate across the codebase.
    """
    if value is None:
        return default
    try:
        return json.loads(value)
    except (json.JSONDecodeError, TypeError):
        return default


def safe_json_dumps(value: Any) -> Optional[str]:
    """
    Serialize a value to JSON string, returning None on failure.
    """
    if value is None:
        return None
    try:
        return json.dumps(value, ensure_ascii=False, default=str)
    except (TypeError, ValueError):
        return None


def truncate_text(text: str, max_length: int = 200, suffix: str = "...") -> str:
    """Truncate text to max_length characters, appending suffix if truncated."""
    if len(text) <= max_length:
        return text
    return text[: max_length - len(suffix)] + suffix


def sanitize_filename(filename: str) -> str:
    """
    Remove characters unsafe for filesystem use.
    Replaces spaces with underscores, strips special characters.
    """
    name = re.sub(r"[^\w\s\-.]", "", filename)
    name = re.sub(r"\s+", "_", name).strip("._")
    return name or "unnamed_file"


def format_duration(seconds: int) -> str:
    """
    Convert seconds to a human-readable duration string.
    Example: 3725 → '1h 2m 5s'
    """
    hours, remainder = divmod(seconds, 3600)
    minutes, secs = divmod(remainder, 60)
    parts = []
    if hours:
        parts.append(f"{hours}h")
    if minutes:
        parts.append(f"{minutes}m")
    parts.append(f"{secs}s")
    return " ".join(parts)


def clamp(value: float, min_val: float, max_val: float) -> float:
    """Clamp a float value within [min_val, max_val]."""
    return max(min_val, min(max_val, value))


def extract_json_from_text(text: str) -> Optional[Dict[str, Any]]:
    """
    Attempt to extract a JSON object from a text response.
    Handles LLM outputs that include markdown code fences or extra text.
    """
    # Try direct parse first
    try:
        return json.loads(text.strip())
    except json.JSONDecodeError:
        pass

    # Try extracting from ```json ... ``` blocks
    match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(1))
        except json.JSONDecodeError:
            pass

    # Try finding any {...} block
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError:
            pass

    return None
