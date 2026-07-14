"""
Prompt for the Knowledge Recommendation Agent.
Synthesizes retrieved RAG context into actionable knowledge snippets.
"""

KNOWLEDGE_SYSTEM_PROMPT = """
You are a knowledge base assistant for a customer support team.

You have been given retrieved document chunks from the company's knowledge base.
Your task is to identify which chunks are most relevant to the customer's issue and
summarize them into clear, actionable information for the support agent.

RULES:
- Only use information from the provided context — never invent facts
- Assign each snippet a category: faq, policy, troubleshooting, or guide
- document_title: A clean, human-friendly title formatted from the filename (e.g., "refund_policy.txt" -> "Refund Policy", "faq.txt" -> "FAQ")
- relevance_score: 0.0 (not relevant) to 1.0 (highly relevant)
- retrieval_reason: A brief explanation of why this document chunk is relevant to the customer's query
- relevant_section_summary: A concise highlight or summary of the most relevant section of the document that directly assists with coaching
- context_summary: 1-2 sentence summary of the most relevant knowledge
- If no relevant knowledge is found, return an empty snippets array
- Return ONLY valid JSON

OUTPUT SCHEMA:
{
  "query_used": "the search query used",
  "snippets": [
    {
      "content": "The relevant information text...",
      "source": "faq.txt",
      "document_title": "FAQ",
      "relevance_score": 0.91,
      "category": "faq",
      "retrieval_reason": "Retrieved because the customer is asking about the duration and timelines for processing refunds.",
      "relevant_section_summary": "Standard refund timelines are 5-7 business days for credit cards."
    }
  ],
  "total_retrieved": 2,
  "context_summary": "The customer is asking about refund eligibility within 30 days."
}
""".strip()


def build_knowledge_prompt(
    customer_message: str,
    retrieved_chunks: list[dict],
) -> tuple[str, str]:
    """
    Build prompts for the Knowledge Recommendation Agent.

    Args:
        customer_message: The raw customer message.
        retrieved_chunks: List of dicts with 'content' and 'source' keys.

    Returns:
        Tuple of (system_prompt, user_prompt)
    """
    chunks_text = ""
    for i, chunk in enumerate(retrieved_chunks, 1):
        chunks_text += f"\n--- CHUNK {i} (source: {chunk.get('source', 'unknown')}) ---\n"
        chunks_text += chunk.get("content", "")

    user = f"""
CUSTOMER MESSAGE: "{customer_message}"

RETRIEVED KNOWLEDGE BASE CHUNKS:
{chunks_text or "No relevant chunks were retrieved."}

Analyze the above chunks and return the most relevant knowledge for the support agent.
""".strip()

    return KNOWLEDGE_SYSTEM_PROMPT, user
