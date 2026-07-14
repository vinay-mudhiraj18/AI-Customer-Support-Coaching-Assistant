"""
Centralized logging configuration using Loguru.
Call setup_logging() once at application startup.
"""

import sys
from pathlib import Path

from loguru import logger

from config.settings import get_settings


def setup_logging() -> None:
    """
    Configure Loguru logger with console and file sinks.
    - Console: colored, human-readable output
    - File: JSON-structured, rotation-enabled for production
    """
    settings = get_settings()

    # Remove default handler
    logger.remove()

    log_level = settings.log_level.upper()

    # Console sink — always active
    logger.add(
        sys.stdout,
        level=log_level,
        colorize=True,
        format=(
            "<green>{time:YYYY-MM-DD HH:mm:ss}</green> | "
            "<level>{level: <8}</level> | "
            "<cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> | "
            "<level>{message}</level>"
        ),
        backtrace=True,
        diagnose=settings.debug,
    )

    # File sink — structured logs, 10 MB rotation, 7-day retention
    log_path = Path(settings.log_file)
    log_path.parent.mkdir(parents=True, exist_ok=True)

    logger.add(
        str(log_path),
        level=log_level,
        rotation="10 MB",
        retention="7 days",
        compression="zip",
        serialize=True,  # JSON format
        backtrace=True,
        diagnose=settings.debug,
        enqueue=True,  # Thread-safe async logging
    )

    logger.info(
        "Logging initialized",
        env=settings.app_env,
        level=log_level,
        log_file=str(log_path),
    )
