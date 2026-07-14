"""
ChromaDB Vector Store wrapper.
Provides document indexing and similarity search using persistent ChromaDB.
"""

from functools import lru_cache
from typing import Any, Dict, List, Optional, Tuple

from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document
from loguru import logger

from config.settings import get_settings
from rag.embedder import get_embeddings

settings = get_settings()


class ChromaVectorStore:
    """
    Persistent ChromaDB vector store for the knowledge base.

    All documents are embedded using sentence-transformers and stored
    in a local ChromaDB collection that persists across restarts.
    """

    def __init__(self) -> None:
        self._embeddings = get_embeddings()
        self._db: Optional[Chroma] = None
        self._initialize()

    def _initialize(self) -> None:
        """Initialize or load the existing ChromaDB collection."""
        try:
            self._db = Chroma(
                collection_name=settings.chroma_collection_name,
                embedding_function=self._embeddings,
                persist_directory=settings.chroma_persist_directory,
            )
            count = self._db._collection.count()
            logger.info(
                "ChromaDB initialized",
                collection=settings.chroma_collection_name,
                persist_dir=settings.chroma_persist_directory,
                document_count=count,
            )
        except Exception as e:
            logger.exception("Failed to initialize ChromaDB", error=str(e))
            raise

    def add_documents(self, documents: List[Document], source_id: str) -> int:
        """
        Add documents to the vector store.

        Args:
            documents: List of LangChain Document objects (chunked).
            source_id: Identifier to tag all chunks (usually filename).

        Returns:
            Number of chunks successfully added.
        """
        if not documents:
            logger.warning("ChromaVectorStore.add_documents called with empty list")
            return 0

        # Tag all chunks with the source_id for filtered retrieval
        for doc in documents:
            doc.metadata["source_id"] = source_id

        try:
            self._db.add_documents(documents)
            logger.info(
                "ChromaVectorStore added documents",
                source_id=source_id,
                chunk_count=len(documents),
            )
            return len(documents)
        except Exception as e:
            logger.exception(
                "ChromaVectorStore failed to add documents",
                source_id=source_id,
                error=str(e),
            )
            raise

    def similarity_search_with_scores(
        self,
        query: str,
        k: int = 4,
        filter: Optional[Dict[str, Any]] = None,
    ) -> List[Tuple[Document, float]]:
        """
        Perform similarity search and return documents with scores.

        Args:
            query: The search query.
            k: Number of results to return.
            filter: Optional metadata filter dict.

        Returns:
            List of (Document, relevance_score) tuples.
        """
        if not query.strip():
            return []

        try:
            results = self._db.similarity_search_with_relevance_scores(
                query=query,
                k=k,
                filter=filter,
            )
            return results
        except Exception as e:
            logger.error("Similarity search failed", error=str(e))
            return []

    def delete_by_source(self, source_id: str) -> None:
        """
        Delete all chunks associated with a source file.

        Args:
            source_id: The source identifier used when adding documents.
        """
        try:
            self._db._collection.delete(where={"source_id": source_id})
            logger.info("ChromaVectorStore deleted source", source_id=source_id)
        except Exception as e:
            logger.error(
                "Failed to delete from ChromaDB", source_id=source_id, error=str(e)
            )
            raise

    def get_collection_count(self) -> int:
        """Return total number of chunks in the collection."""
        return self._db._collection.count()


@lru_cache(maxsize=1)
def get_vector_store() -> ChromaVectorStore:
    """Return a cached ChromaVectorStore singleton."""
    return ChromaVectorStore()
