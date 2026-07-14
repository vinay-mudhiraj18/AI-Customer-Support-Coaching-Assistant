"""
Document Loader.
Loads PDF, TXT, and DOCX files into LangChain Document objects.
"""

from pathlib import Path
from typing import List

from langchain_core.documents import Document
from loguru import logger

from core.exceptions import FileUploadException


class DocumentLoader:
    """
    Loads documents from the filesystem into LangChain Document objects.

    Supports: PDF, TXT, DOCX
    Each document chunk preserves source metadata for attribution.
    """

    def load(self, file_path: str) -> List[Document]:
        """
        Load a document file and return a list of LangChain Documents.

        Args:
            file_path: Absolute or relative path to the document.

        Returns:
            List of Document objects with page_content and metadata.

        Raises:
            FileUploadException: If file type is unsupported or loading fails.
        """
        path = Path(file_path)

        if not path.exists():
            raise FileUploadException(f"File not found: {file_path}")

        ext = path.suffix.lower().lstrip(".")
        loader_map = {
            "pdf": self._load_pdf,
            "txt": self._load_txt,
            "docx": self._load_docx,
        }

        if ext not in loader_map:
            raise FileUploadException(
                f"Unsupported file type: .{ext}. Supported: pdf, txt, docx"
            )

        try:
            docs = loader_map[ext](path)
            logger.info(
                "DocumentLoader loaded file",
                filename=path.name,
                file_type=ext,
                doc_count=len(docs),
            )
            return docs
        except FileUploadException:
            raise
        except Exception as e:
            logger.exception("DocumentLoader failed", filename=path.name, error=str(e))
            raise FileUploadException(f"Failed to load '{path.name}': {e}")

    def _load_pdf(self, path: Path) -> List[Document]:
        """Load a PDF file using pypdf."""
        from pypdf import PdfReader

        reader = PdfReader(str(path))
        docs = []
        for i, page in enumerate(reader.pages):
            text = page.extract_text() or ""
            if text.strip():
                docs.append(
                    Document(
                        page_content=text,
                        metadata={
                            "source": path.name,
                            "page": i + 1,
                            "file_type": "pdf",
                        },
                    )
                )
        return docs

    def _load_txt(self, path: Path) -> List[Document]:
        """Load a plain text file."""
        content = path.read_text(encoding="utf-8", errors="replace")
        return [
            Document(
                page_content=content,
                metadata={"source": path.name, "file_type": "txt"},
            )
        ]

    def _load_docx(self, path: Path) -> List[Document]:
        """Load a DOCX file using python-docx."""
        from docx import Document as DocxDocument

        doc = DocxDocument(str(path))
        full_text = "\n".join(
            para.text for para in doc.paragraphs if para.text.strip()
        )
        return [
            Document(
                page_content=full_text,
                metadata={"source": path.name, "file_type": "docx"},
            )
        ]
