"""
Knowledge Recommendation Agent.
Retrieves and synthesizes relevant knowledge base content using RAG.
"""

from typing import Optional
from loguru import logger

from prompts.knowledge_prompt import build_knowledge_prompt
from rag.retriever import KnowledgeRetriever
from schemas.agent_schema import KnowledgeOutput
from services.grok_client import call_grok_structured


class KnowledgeAgent:
    """
    Retrieves relevant knowledge base articles for the current customer issue
    and synthesizes them into actionable guidance for the support agent.

    Pipeline:
        customer message → vector search (ChromaDB) → LLM synthesis → KnowledgeOutput
    """

    def __init__(self, retriever: KnowledgeRetriever) -> None:
        self._retriever = retriever

    async def retrieve_and_synthesize(
        self,
        customer_message: str,
        topic: Optional[str] = None,
        top_k: int = 4,
    ) -> KnowledgeOutput:
        """
        Retrieve relevant knowledge chunks and synthesize them.

        Args:
            customer_message: Raw customer message as the search query.
            topic: Support topic or scenario name (e.g. Delivery Delay).
            top_k: Number of chunks to return.

        Returns:
            KnowledgeOutput with ranked, categorized knowledge snippets.
        """
        logger.info(
            "KnowledgeAgent retrieving documents",
            topic=topic,
            query_preview=customer_message[:60],
        )

        # Build a search query using topic + message
        prefix = f"{topic}: " if topic else ""
        search_query = f"{prefix}{customer_message}"

        # Retrieve raw chunks from ChromaDB
        chunks = await self._retriever.retrieve(query=search_query, top_k=top_k)

        logger.debug(
            "KnowledgeAgent retrieved chunks",
            chunk_count=len(chunks),
        )

        if not chunks:
            logger.warning("No knowledge chunks retrieved for query", query=search_query)
            return KnowledgeOutput(
                query_used=search_query,
                snippets=[],
                total_retrieved=0,
                context_summary="No relevant knowledge base content found.",
            )

        system_prompt, user_prompt = build_knowledge_prompt(
            customer_message=customer_message,
            retrieved_chunks=chunks,
        )

        result = await call_grok_structured(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            schema_class=KnowledgeOutput,
            temperature=0.1,
            max_tokens=800,
        )

        logger.debug(
            "KnowledgeAgent synthesis complete",
            snippets=len(result.snippets),
        )
        return result
