"""
Document Chunker.
Splits large documents into overlapping chunks for embedding.
"""

from typing import List

from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from loguru import logger

from config.settings import get_settings

settings = get_settings()


class DocumentChunker:
    """
    Splits documents into fixed-size overlapping chunks.

    Uses RecursiveCharacterTextSplitter which tries to split on
    natural boundaries (paragraphs → sentences → words → characters).
    """

    def __init__(
        self,
        chunk_size: int = None,
        chunk_overlap: int = None,
    ) -> None:
        self._splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size or settings.rag_chunk_size,
            chunk_overlap=chunk_overlap or settings.rag_chunk_overlap,
            length_function=len,
            separators=["\n\n", "\n", ". ", " ", ""],
        )

    def chunk(self, documents: List[Document]) -> List[Document]:
        """
        Split a list of documents into chunks.

        Args:
            documents: Raw documents from the loader.

        Returns:
            List of chunked Document objects with preserved metadata.
        """
        chunks = self._splitter.split_documents(documents)

        # Add chunk index to metadata for traceability
        for i, chunk in enumerate(chunks):
            chunk.metadata["chunk_index"] = i
            chunk.metadata["chunk_total"] = len(chunks)

        logger.info(
            "DocumentChunker split documents",
            input_docs=len(documents),
            output_chunks=len(chunks),
            chunk_size=self._splitter._chunk_size,
            chunk_overlap=self._splitter._chunk_overlap,
        )
        return chunks
