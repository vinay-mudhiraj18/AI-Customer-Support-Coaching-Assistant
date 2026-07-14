"""
Knowledge Retriever.
Queries ChromaDB for semantically similar document chunks.
"""

from typing import Any, Dict, List

from loguru import logger

from config.settings import get_settings
from vectorstore.chroma_store import ChromaVectorStore

settings = get_settings()


class KnowledgeRetriever:
    """
    Retrieves relevant knowledge chunks from the ChromaDB vector store.

    Wraps the ChromaDB similarity search and formats results
    into a standardized dict format for agent consumption.
    """

    def __init__(self, vector_store: ChromaVectorStore) -> None:
        self._store = vector_store

    async def retrieve(
        self,
        query: str,
        top_k: int = None,
        filter_metadata: Dict[str, Any] = None,
    ) -> List[Dict[str, Any]]:
        """
        Retrieve the top-k most relevant chunks for a query.

        Args:
            query: The search query string.
            top_k: Number of results to return (defaults to RAG_TOP_K setting).
            filter_metadata: Optional ChromaDB metadata filter.

        Returns:
            List of dicts with 'content', 'source', and 'score' keys.
        """
        k = top_k or settings.rag_top_k

        logger.debug(
            "KnowledgeRetriever querying",
            query_preview=query[:60],
            top_k=k,
        )

        try:
            results = self._store.similarity_search_with_scores(
                query=query,
                k=k,
                filter=filter_metadata,
            )
        except Exception as e:
            logger.error("ChromaDB similarity search failed", error=str(e))
            return []

        chunks = []
        for doc, score in results:
            chunks.append(
                {
                    "content": doc.page_content,
                    "source": doc.metadata.get("source", "unknown"),
                    "score": float(score),
                    "metadata": doc.metadata,
                }
            )

        logger.debug(
            "KnowledgeRetriever results",
            chunks_retrieved=len(chunks),
            top_score=chunks[0]["score"] if chunks else 0,
        )
        return chunks

    async def retrieve_by_source(self, source: str, top_k: int = 10) -> List[Dict[str, Any]]:
        """Retrieve all chunks from a specific source file."""
        return await self.retrieve(
            query="",
            top_k=top_k,
            filter_metadata={"source": source},
        )
