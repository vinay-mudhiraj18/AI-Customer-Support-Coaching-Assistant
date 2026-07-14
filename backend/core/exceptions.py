"""
Custom application exceptions and FastAPI exception handlers.
Provides structured error responses across all layers.
"""

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from loguru import logger


# ─── Domain Exceptions ────────────────────────────────────────────────────────

class AICSCAException(Exception):
    """Base exception for all application errors."""

    def __init__(self, message: str, status_code: int = 500) -> None:
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class SessionNotFoundException(AICSCAException):
    """Raised when a coaching session does not exist."""

    def __init__(self, session_id: str) -> None:
        super().__init__(
            message=f"Session '{session_id}' not found.",
            status_code=status.HTTP_404_NOT_FOUND,
        )


class SessionAlreadyClosedException(AICSCAException):
    """Raised when attempting to add messages to a closed session."""

    def __init__(self, session_id: str) -> None:
        super().__init__(
            message=f"Session '{session_id}' is already closed.",
            status_code=status.HTTP_409_CONFLICT,
        )


class KnowledgeFileNotFoundException(AICSCAException):
    """Raised when a knowledge base file does not exist."""

    def __init__(self, file_id: str) -> None:
        super().__init__(
            message=f"Knowledge file '{file_id}' not found.",
            status_code=status.HTTP_404_NOT_FOUND,
        )


class ReportNotFoundException(AICSCAException):
    """Raised when a coaching report does not exist."""

    def __init__(self, session_id: str) -> None:
        super().__init__(
            message=f"Report for session '{session_id}' not found.",
            status_code=status.HTTP_404_NOT_FOUND,
        )


class AgentExecutionException(AICSCAException):
    """Raised when an AI agent fails to produce a valid response."""

    def __init__(self, agent_name: str, reason: str) -> None:
        super().__init__(
            message=f"Agent '{agent_name}' execution failed: {reason}",
            status_code=status.HTTP_502_BAD_GATEWAY,
        )


class FileUploadException(AICSCAException):
    """Raised on invalid or oversized file uploads."""

    def __init__(self, reason: str) -> None:
        super().__init__(
            message=f"File upload error: {reason}",
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )


class VectorStoreException(AICSCAException):
    """Raised on ChromaDB or embedding errors."""

    def __init__(self, reason: str) -> None:
        super().__init__(
            message=f"Vector store error: {reason}",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class GrokAPIException(AICSCAException):
    """Raised when the Grok API returns an error."""

    def __init__(self, reason: str) -> None:
        super().__init__(
            message=f"Grok API error: {reason}",
            status_code=status.HTTP_502_BAD_GATEWAY,
        )


# ─── FastAPI Exception Handlers ───────────────────────────────────────────────

def _error_response(status_code: int, message: str, detail: str = "") -> JSONResponse:
    """Build a consistent JSON error envelope."""
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "error": {
                "message": message,
                "detail": detail,
            },
        },
    )


def register_exception_handlers(app: FastAPI) -> None:
    """Attach all custom exception handlers to the FastAPI app."""

    @app.exception_handler(AICSCAException)
    async def aicsca_exception_handler(
        request: Request, exc: AICSCAException
    ) -> JSONResponse:
        logger.warning(
            "Application exception",
            path=str(request.url),
            error=exc.message,
            status_code=exc.status_code,
        )
        return _error_response(exc.status_code, exc.message)

    @app.exception_handler(404)
    async def not_found_handler(
        request: Request, exc: Exception
    ) -> JSONResponse:
        return _error_response(404, "Resource not found.", str(request.url))

    @app.exception_handler(405)
    async def method_not_allowed_handler(
        request: Request, exc: Exception
    ) -> JSONResponse:
        return _error_response(405, "Method not allowed.")

    @app.exception_handler(500)
    async def internal_error_handler(
        request: Request, exc: Exception
    ) -> JSONResponse:
        logger.exception("Unhandled server error", path=str(request.url))
        return _error_response(500, "Internal server error. Please try again.")
