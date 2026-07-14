"""
Verification script to test that all AI agents are fully operational.
"""
import asyncio
from typing import List
from models.message_model import MessageModel
from models.session_model import SessionModel
from models.report_model import ReportModel
from models.knowledge_file_model import KnowledgeFileModel
from agents.intent_sentiment_agent import IntentSentimentAgent
from agents.knowledge_agent import KnowledgeAgent
from agents.coaching_agent import CoachingAgent
from agents.escalation_agent import EscalationAgent
from agents.simulator_agent import SimulatorAgent
from agents.summary_agent import SummaryAgent
from rag.retriever import KnowledgeRetriever
from vectorstore.chroma_store import get_vector_store


async def test_all_agents():
    print("==================================================")
    print("STARTING INTEGRATED AGENT VERIFICATION")
    print("==================================================")

    # 1. Test Intent & Sentiment Agent
    print("\n--- 1. Testing IntentSentimentAgent ---")
    intent_agent = IntentSentimentAgent()
    customer_message = "I need a refund for my billing double charge. This is the second time it has happened!"
    conversation_history = "AGENT: How can I help you today?\nCUSTOMER: Hi, I have a billing issue."
    
    intent_result = await intent_agent.analyze(
        customer_message=customer_message,
        conversation_history=conversation_history,
    )
    print("Success! Result:")
    print(f"  Intent: {intent_result.intent}")
    print(f"  Emotion: {intent_result.emotion}")
    print(f"  Frustration Level: {intent_result.frustration_level}/10")
    print(f"  Sentiment Score: {intent_result.sentiment_score}")

    # 2. Test Knowledge Agent
    print("\n--- 2. Testing KnowledgeAgent ---")
    vector_store = get_vector_store()
    retriever = KnowledgeRetriever(vector_store=vector_store)
    knowledge_agent = KnowledgeAgent(retriever=retriever)
    
    knowledge_result = await knowledge_agent.retrieve_and_synthesize(
        customer_message=customer_message,
        intent=intent_result.intent,
        top_k=2,
    )
    print("Success! Result:")
    print(f"  Query Used: '{knowledge_result.query_used}'")
    print(f"  Context Summary: '{knowledge_result.context_summary}'")
    print(f"  Snippets Retrieved: {len(knowledge_result.snippets)}")

    # 3. Test Coaching Agent
    print("\n--- 3. Testing CoachingAgent ---")
    coaching_agent = CoachingAgent()
    coaching_result = await coaching_agent.coach(
        conversation_history=conversation_history,
        customer_message=customer_message,
        intent=intent_result.intent,
        emotion=intent_result.emotion,
        frustration_level=intent_result.frustration_level,
        knowledge_output=knowledge_result,
        agent_last_message="How can I help you today?",
    )
    print("Success! Result:")
    print(f"  Suggested Response: '{coaching_result.suggested_response}'")
    print(f"  Tips: {coaching_result.communication_tips}")
    print(f"  Tone Score: {coaching_result.tone_score}/10")

    # 4. Test Escalation Agent
    print("\n--- 4. Testing EscalationAgent ---")
    escalation_agent = EscalationAgent()
    escalation_result = await escalation_agent.assess(
        conversation_history=conversation_history,
        customer_message=customer_message,
        frustration_level=intent_result.frustration_level,
        sentiment_trend="declining",
        message_count=3,
    )
    print("Success! Result:")
    print(f"  Escalation Risk: {escalation_result.escalation_risk}")
    print(f"  Risk Level: {escalation_result.risk_level}")
    print(f"  Recommended Action: {escalation_result.recommended_action}")

    # 5. Test Simulator Agent
    print("\n--- 5. Testing SimulatorAgent ---")
    simulator_agent = SimulatorAgent()
    simulator_result = await simulator_agent.generate_message(
        persona="frustrated",
        difficulty="Medium",
        topic="Refund Request",
        emotion_state="neutral",
        conversation_history=conversation_history,
    )
    print("Success! Result:")
    print(f"  Simulated Reply: '{simulator_result.message}'")
    print(f"  Emotion State: {simulator_result.emotion_state}")
    print(f"  Satisfaction Level: {simulator_result.satisfaction_level}/10")

    # 6. Test Summary Agent
    print("\n--- 6. Testing SummaryAgent ---")
    summary_agent = SummaryAgent()
    
    # Instantiate Mock MessageModel objects (no need to save in DB)
    msg1 = MessageModel(
        role="agent",
        content="How can I help you today?",
        sequence_number=1
    )
    msg2 = MessageModel(
        role="customer",
        content="I need a refund for my billing double charge. This is the second time it has happened!",
        intent=intent_result.intent,
        emotion=intent_result.emotion,
        frustration_level=intent_result.frustration_level,
        sentiment_score=intent_result.sentiment_score,
        escalation_risk=escalation_result.escalation_risk,
        sequence_number=2
    )
    
    metadata = {
        "session_id": "test-session-uuid",
        "mode": "simulator",
        "agent_name": "Test Agent",
        "customer_persona": "frustrated",
        "topic": "Refund Request",
    }
    
    report_result = await summary_agent.generate_report(
        messages=[msg1, msg2],
        session_metadata=metadata,
    )
    print("Success! Result:")
    print(f"  Overall Score: {report_result.overall_score}/100")
    print(f"  Resolution Status: {report_result.resolution_status}")
    print(f"  Strengths: {report_result.strengths}")
    print(f"  Coaching Recommendations: {report_result.coaching_recommendations}")
    
    print("\n==================================================")
    print("ALL AGENTS ARE FUNCTIONING PERFECTLY!")
    print("==================================================")


if __name__ == "__main__":
    asyncio.run(test_all_agents())
