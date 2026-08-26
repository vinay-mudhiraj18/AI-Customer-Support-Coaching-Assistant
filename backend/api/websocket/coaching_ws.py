"""
WebSocket Coaching Endpoint.
Handles real-time AI coaching for live support conversations.

Flow:
  Client connects → sends message → Orchestrator runs all agents →
  results sent back instantly → message + analysis persisted to DB
"""

import asyncio
import json
import random
import jwt
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from loguru import logger

from config.settings import get_settings
from core.security import ALGORITHM

from agents.orchestrator import AgentOrchestrator
from api.websocket.connection_manager import manager
from database.session import AsyncSessionLocal
from rag.retriever import KnowledgeRetriever
from schemas.agent_schema import WebSocketIncoming
from services.message_service import MessageService
from services.session_service import SessionService
from vectorstore.chroma_store import get_vector_store

router = APIRouter()


def _get_orchestrator() -> AgentOrchestrator:
    """Build the orchestrator with the shared vector store."""
    vector_store = get_vector_store()
    retriever = KnowledgeRetriever(vector_store=vector_store)
    return AgentOrchestrator(retriever=retriever)


@router.websocket("/ws/coaching/{session_id}")
async def coaching_websocket(websocket: WebSocket, session_id: str) -> None:
    """
    WebSocket endpoint for real-time AI coaching.

    URL: ws://host/ws/coaching/{session_id}

    Client sends JSON:
    {
        "session_id": "uuid",
        "role": "customer" | "agent",
        "content": "Message text",
        "request_simulator": false
    }

    Server responds with JSON matching WebSocketOutgoing schema.
    """
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=1008, reason="Missing token")
        return
        
    settings = get_settings()
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[ALGORITHM])
        user_id = payload.get("id")
        if not user_id:
            await websocket.close(code=1008, reason="Invalid token")
            return
    except Exception:
        await websocket.close(code=1008, reason="Invalid token")
        return

    await manager.connect(websocket, session_id)

    orchestrator = _get_orchestrator()

    try:
        # Notify client that connection is established
        await manager.send_json(
            {
                "type": "connected",
                "session_id": session_id,
                "message": "AI coaching session active.",
            },
            websocket,
        )

        # Simulator auto-start check: generate first customer message if history is empty
        async with AsyncSessionLocal() as db_start:
            session_svc = SessionService(db_start)
            try:
                session = await session_svc.get_session(session_id, user_id)
            except Exception as e:
                await manager.send_json({"type": "error", "error": str(e)}, websocket)
                manager.disconnect(websocket, session_id)
                return

            if session.mode == "simulator":
                message_svc = MessageService(db_start)
                messages = await message_svc.get_session_messages(session_id)
                if not messages:
                    logger.info("Simulator mode: generating first customer message...")
                    await manager.send_json(
                        {"type": "thinking", "session_id": session_id}, websocket
                    )

                    # Parse difficulty from metadata
                    metadata = {}
                    if session.metadata_json:
                        metadata = json.loads(session.metadata_json)
                    difficulty = metadata.get("difficulty", "Medium")

                    # Realistic typing delay removed for performance

                    from agents.simulator_agent import SimulatorAgent
                    sim_agent = SimulatorAgent()
                    sim_result = await sim_agent.generate_message(
                        persona=session.customer_persona or "polite",
                        difficulty=difficulty,
                        topic=session.topic or "General Support",
                        emotion_state="neutral",
                        conversation_history="No messages yet. Start the conversation.",
                    )
                    # Persist customer message
                    customer_msg = await message_svc.add_message(
                        session_id=session_id,
                        role="customer",
                        content=sim_result.message,
                    )
                    await db_start.commit()

                    await manager.send_json(
                        {
                            "type": "simulator_message",
                            "message": sim_result.message
                        },
                        websocket
                    )

                    # Run orchestrator
                    result = await orchestrator.process_customer_message(
                        session_id=session_id,
                        message_id=customer_msg.id,
                        customer_message=sim_result.message,
                        all_messages=[customer_msg],
                        request_simulator=False,
                        persona=session.customer_persona,
                        topic=session.topic,
                    )

                    # Update database with analysis
                    async with AsyncSessionLocal() as db2:
                        msg_svc2 = MessageService(db2)
                        existing = await msg_svc2.get_message(customer_msg.id)
                        if existing and result.intent_analysis:
                            existing.intent = result.intent_analysis.intent
                            existing.emotion = result.intent_analysis.emotion
                            existing.sentiment_score = result.intent_analysis.sentiment_score
                            existing.frustration_level = result.intent_analysis.frustration_level
                        if existing and result.escalation:
                            existing.escalation_risk = result.escalation.escalation_risk
                        await db2.commit()

                    # Broadcast the first coaching update to frontend (including customer message)
                    outgoing_data = result.model_dump(mode="json")
                    outgoing_data["simulator_message"] = {
                        "message": sim_result.message,
                        "persona": session.customer_persona,
                        "emotion_state": sim_result.emotion_state,
                        "is_resolved": sim_result.is_resolved,
                        "satisfaction_level": sim_result.satisfaction_level
                    }
                    await manager.send_json(
                        {
                            "type": "coaching_update",
                            **outgoing_data,
                        },
                        websocket,
                    )

        while True:
            raw = await websocket.receive_json()

            try:
                incoming = WebSocketIncoming(**raw)
            except Exception as e:
                await manager.send_json(
                    {"type": "error", "error": f"Invalid message format: {e}"},
                    websocket,
                )
                continue

            logger.info(
                "WebSocket message received",
                session_id=session_id,
                role=incoming.role,
                content_preview=incoming.content[:60],
            )

            async with AsyncSessionLocal() as db:
                session_svc = SessionService(db)
                message_svc = MessageService(db)

                # Validate session exists and belongs to user
                try:
                    session = await session_svc.get_session(session_id, user_id)
                except Exception as e:
                    await manager.send_json(
                        {"type": "error", "error": str(e)}, websocket
                    )
                    continue

                # Persist the incoming message immediately (before AI runs)
                message = await message_svc.add_message(
                    session_id=session_id,
                    role=incoming.role,
                    content=incoming.content,
                )
                await db.commit()

                # Only run AI pipeline for customer messages
                if incoming.role == "customer":
                    # Load conversation history for context
                    all_messages = await message_svc.get_session_messages(session_id)

                    # Send typing indicator
                    await manager.send_json(
                        {"type": "thinking", "session_id": session_id, "stage": "analyzing"}, websocket
                    )

                    try:
                        async def send_status(stage: str):
                            await manager.send_json(
                                {"type": "thinking", "session_id": session_id, "stage": stage},
                                websocket,
                            )

                        result = await orchestrator.process_customer_message(
                            session_id=session_id,
                            message_id=message.id,
                            customer_message=incoming.content,
                            all_messages=all_messages,
                            request_simulator=incoming.request_simulator,
                            persona=session.customer_persona,
                            topic=session.topic,
                            status_callback=send_status,
                        )

                        # Update message with analysis results
                        async with AsyncSessionLocal() as db2:
                            msg_svc2 = MessageService(db2)
                            await msg_svc2.add_message(
                                session_id=session_id,
                                role=incoming.role,
                                content=incoming.content,
                                intent_result=result.intent_analysis,
                                escalation_result=result.escalation,
                                full_analysis=result.model_dump(mode="json"),
                            )
                            # Update the original message
                            existing = await msg_svc2.get_message(message.id)
                            if existing and result.intent_analysis:
                                existing.intent = result.intent_analysis.intent
                                existing.emotion = result.intent_analysis.emotion
                                existing.sentiment_score = result.intent_analysis.sentiment_score
                                existing.frustration_level = result.intent_analysis.frustration_level
                            if existing and result.escalation:
                                existing.escalation_risk = result.escalation.escalation_risk
                            await db2.commit()

                        # Send results to frontend
                        await manager.send_json(
                            {
                                "type": "coaching_update",
                                **result.model_dump(mode="json"),
                            },
                            websocket,
                        )

                    except Exception as e:
                        logger.exception(
                            "Agent pipeline failed",
                            session_id=session_id,
                            error=str(e),
                        )
                        await manager.send_json(
                            {
                                "type": "error",
                                "session_id": session_id,
                                "error": f"AI processing error: {str(e)[:200]}",
                            },
                            websocket,
                        )
                else:
                    # Agent message — just acknowledge
                    await manager.send_json(
                        {
                            "type": "message_saved",
                            "session_id": session_id,
                            "message_id": message.id,
                            "role": incoming.role,
                        },
                        websocket,
                    )

                    # If in simulator mode, automatically generate the customer's response!
                    if session.mode == "simulator":
                        logger.info("Simulator mode: generating next customer message...")
                        await manager.send_json(
                            {"type": "thinking", "session_id": session_id}, websocket
                        )

                        # Realistic typing delay removed for performance

                        # Parse difficulty
                        metadata = {}
                        if session.metadata_json:
                            metadata = json.loads(session.metadata_json)
                        difficulty = metadata.get("difficulty", "Medium")

                        # Load conversation log
                        all_messages = await message_svc.get_session_messages(session_id)
                        conversation_history = "\n".join([f"{m.role.upper()}: {m.content}" for m in all_messages[-10:]])

                        # Get last customer emotion state from previous customer messages
                        last_emotion = "neutral"
                        for msg in reversed(all_messages):
                            if msg.role == "customer" and msg.emotion:
                                last_emotion = msg.emotion
                                break

                        from agents.simulator_agent import SimulatorAgent
                        sim_agent = SimulatorAgent()
                        sim_result = await sim_agent.generate_message(
                            persona=session.customer_persona or "polite",
                            difficulty=difficulty,
                            topic=session.topic or "General Support",
                            emotion_state=last_emotion,
                            conversation_history=conversation_history,
                        )

                        # Persist the customer's response
                        customer_msg = await message_svc.add_message(
                            session_id=session_id,
                            role="customer",
                            content=sim_result.message,
                        )
                        await db.commit()

                        await manager.send_json(
                            {
                                "type": "simulator_message",
                                "message": sim_result.message
                            },
                            websocket
                        )

                        # Load updated message history for orchestrator
                        all_messages_updated = await message_svc.get_session_messages(session_id)

                        # Run the full coaching orchestrator pipeline on this new customer message
                        async def send_status(stage: str):
                            await manager.send_json(
                                {"type": "thinking", "session_id": session_id, "stage": stage},
                                websocket,
                            )

                        result = await orchestrator.process_customer_message(
                            session_id=session_id,
                            message_id=customer_msg.id,
                            customer_message=sim_result.message,
                            all_messages=all_messages_updated,
                            request_simulator=False,
                            persona=session.customer_persona,
                            topic=session.topic,
                            status_callback=send_status,
                        )

                        # Update DB record with analysis results
                        async with AsyncSessionLocal() as db2:
                            msg_svc2 = MessageService(db2)
                            existing = await msg_svc2.get_message(customer_msg.id)
                            if existing and result.intent_analysis:
                                existing.intent = result.intent_analysis.intent
                                existing.emotion = result.intent_analysis.emotion
                                existing.sentiment_score = result.intent_analysis.sentiment_score
                                existing.frustration_level = result.intent_analysis.frustration_level
                            if existing and result.escalation:
                                existing.escalation_risk = result.escalation.escalation_risk
                            await db2.commit()

                        # Send coaching update with the new customer message
                        outgoing_data = result.model_dump(mode="json")
                        outgoing_data["simulator_message"] = {
                            "message": sim_result.message,
                            "persona": session.customer_persona,
                            "emotion_state": sim_result.emotion_state,
                            "is_resolved": sim_result.is_resolved,
                            "satisfaction_level": sim_result.satisfaction_level
                        }
                        await manager.send_json(
                            {
                                "type": "coaching_update",
                                **outgoing_data,
                            },
                            websocket,
                        )

    except WebSocketDisconnect:
        manager.disconnect(websocket, session_id)
        logger.info("WebSocket client disconnected", session_id=session_id)
    except Exception as e:
        logger.exception("Unexpected WebSocket error", session_id=session_id, error=str(e))
        try:
            await manager.send_json(
                {
                    "type": "error",
                    "session_id": session_id,
                    "error": f"Unexpected WebSocket error: {str(e)[:200]}",
                },
                websocket,
            )
        except Exception:
            pass
        manager.disconnect(websocket, session_id)
