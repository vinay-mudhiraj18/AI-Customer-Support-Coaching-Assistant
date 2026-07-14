"""
WebSocket Connection Manager.
Tracks active WebSocket connections per session and broadcasts messages.
"""

from typing import Dict, List

from fastapi import WebSocket
from loguru import logger


class ConnectionManager:
    """
    Manages active WebSocket connections.

    Each session can have multiple connected clients (e.g., agent + supervisor).
    Thread-safe for use with asyncio.
    """

    def __init__(self) -> None:
        # session_id → list of connected WebSocket instances
        self._active: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, session_id: str) -> None:
        """Accept and register a new WebSocket connection."""
        await websocket.accept()
        if session_id not in self._active:
            self._active[session_id] = []
        self._active[session_id].append(websocket)

        logger.info(
            "WebSocket connected",
            session_id=session_id,
            total_connections=len(self._active[session_id]),
        )

    def disconnect(self, websocket: WebSocket, session_id: str) -> None:
        """Remove a WebSocket connection from the registry."""
        if session_id in self._active:
            try:
                self._active[session_id].remove(websocket)
            except ValueError:
                pass
            if not self._active[session_id]:
                del self._active[session_id]

        logger.info("WebSocket disconnected", session_id=session_id)

    async def send_json(self, data: dict, websocket: WebSocket) -> None:
        """Send a JSON message to a specific WebSocket client."""
        try:
            await websocket.send_json(data)
        except Exception as e:
            logger.warning("Failed to send WebSocket message", error=str(e))

    async def broadcast_to_session(self, data: dict, session_id: str) -> None:
        """Broadcast a JSON message to all clients connected to a session."""
        connections = self._active.get(session_id, [])
        dead = []
        for ws in connections:
            try:
                await ws.send_json(data)
            except Exception as e:
                logger.warning(
                    "Failed to broadcast to WebSocket",
                    session_id=session_id,
                    error=str(e),
                )
                dead.append(ws)
        # Clean up dead connections
        for ws in dead:
            self.disconnect(ws, session_id)

    def get_connection_count(self, session_id: str) -> int:
        """Return number of active connections for a session."""
        return len(self._active.get(session_id, []))

    def get_all_session_ids(self) -> List[str]:
        """Return all session IDs with active connections."""
        return list(self._active.keys())


# Singleton shared across the application
manager = ConnectionManager()
