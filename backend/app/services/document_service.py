
import io
import logging
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import UUID, uuid4

import fitz
from docx import Document as DocxDocument

from app.core.config import get_settings
from app.repositories.chunk_repository import ChunkRepository
from app.repositories.document_repository import DocumentRepository
from app.repositories.embedding_repository import EmbeddingRepository
from app.services.embedding_service import get_embedding_service
from app.services.text_chunker import TextChunk, chunk_text
from app.storage.local_storage import LocalStorage


logger = logging.getLogger(__name__)

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}

ALLOWED_CONTENT_TYPES = {
    ".pdf": {"application/pdf"},
    ".docx": {
        "application/vnd.openxmlformats-officedocument."
        "wordprocessingml.document"
    },
    ".txt": {"text/plain"},
}

DEFAULT_CHUNK_SIZE = 1200
DEFAULT_CHUNK_OVERLAP = 200


class DocumentService:
    def __init__(self) -> None:
        settings = get_settings()

        self.max_file_size = (
            settings.MAX_DOCUMENT_SIZE_MB * 1024 * 1024
        )

        self.storage = LocalStorage(
            settings.DOCUMENT_STORAGE_DIR
        )

        self.repository = DocumentRepository(
            settings.DOCUMENT_DATABASE_PATH
        )

        self.chunk_repository = ChunkRepository(
            settings.DOCUMENT_DATABASE_PATH
        )

        self.embedding_repository = EmbeddingRepository(
            settings.DOCUMENT_DATABASE_PATH
        )

    def _validate_file(
        self,
        filename: str,
        content_type: str,
        content: bytes,
    ) -> str:
        extension = Path(filename).suffix.lower()

        if extension not in ALLOWED_EXTENSIONS:
            raise ValueError("Unsupported document format.")

        if not content:
            raise ValueError("Uploaded document is empty.")

        if len(content) > self.max_file_size:
            raise ValueError(
                f"File exceeds the maximum size of "
                f"{self.max_file_size // (1024 * 1024)} MB."
            )

        allowed_types = ALLOWED_CONTENT_TYPES[extension]

        if content_type not in allowed_types:
            raise ValueError("Invalid content type for this file.")

        if extension == ".pdf" and not content.startswith(b"%PDF-"):
            raise ValueError("Invalid PDF file signature.")

        if extension == ".docx":
            try:
                with zipfile.ZipFile(
                    io.BytesIO(content)
                ) as archive:
                    required_files = {
                        "[Content_Types].xml",
                        "word/document.xml",
                    }

                    if not required_files.issubset(
                        set(archive.namelist())
                    ):
                        raise ValueError("Invalid DOCX document.")

            except zipfile.BadZipFile as exc:
                raise ValueError(
                    "Invalid DOCX document."
                ) from exc

        if extension == ".txt":
            try:
                content.decode("utf-8-sig")
            except UnicodeDecodeError as exc:
                raise ValueError(
                    "TXT documents must use UTF-8 encoding."
                ) from exc

        return extension

    def _extract_text(
        self,
        extension: str,
        content: bytes,
    ) -> str:
        if extension == ".pdf":
            with fitz.open(
                stream=content,
                filetype="pdf",
            ) as pdf:
                text = "\n".join(
                    page.get_text("text")
                    for page in pdf
                )

        elif extension == ".docx":
            document = DocxDocument(io.BytesIO(content))

            paragraphs = [
                paragraph.text
                for paragraph in document.paragraphs
                if paragraph.text.strip()
            ]

            table_rows = [
                " | ".join(cell.text for cell in row.cells)
                for table in document.tables
                for row in table.rows
            ]

            text = "\n".join(paragraphs + table_rows)

        else:
            text = content.decode("utf-8-sig")

        if not text.strip():
            raise ValueError(
                "No extractable text found in the document."
            )

        return text.strip()

    def _create_chunks(
        self,
        extracted_text: str,
    ) -> list[TextChunk]:
        return chunk_text(
            text=extracted_text,
            chunk_size=DEFAULT_CHUNK_SIZE,
            chunk_overlap=DEFAULT_CHUNK_OVERLAP,
        )

    def upload_document(
        self,
        filename: str,
        content_type: str,
        content: bytes,
    ) -> dict[str, Any]:
        extension = self._validate_file(
            filename,
            content_type,
            content,
        )

        extracted_text = self._extract_text(
            extension,
            content,
        )

        chunks = self._create_chunks(extracted_text)

        if not chunks:
            raise ValueError(
                "Document could not be divided into text chunks."
            )

        # Generate embeddings before persisting the document.
        embedding_service = get_embedding_service()

        embeddings = embedding_service.generate_embeddings(
            [chunk.text for chunk in chunks]
        )

        if len(embeddings) != len(chunks):
            raise ValueError(
                "Embedding count does not match chunk count."
            )

        embedding_dimension = embedding_service.embedding_dimension
        model_name = embedding_service.model_name

        document_id = uuid4()

        created_at = datetime.now(
            timezone.utc
        ).isoformat()

        document_created = False

        try:
            self.storage.save_original(
                document_id,
                extension,
                content,
            )

            self.storage.save_extracted_text(
                document_id,
                extracted_text,
            )

            record: dict[str, Any] = {
                "id": str(document_id),
                "filename": Path(filename).name,
                "file_type": extension.lstrip("."),
                "content_type": content_type,
                "size_bytes": len(content),
                "status": "completed",
                "extracted_characters": len(extracted_text),
                "created_at": created_at,
                "storage_extension": extension,
            }

            self.repository.create(record)
            document_created = True

            chunk_ids = self.chunk_repository.create_many(
                document_id,
                chunks,
            )

            self.embedding_repository.create_many(
                chunk_ids=chunk_ids,
                embeddings=embeddings,
                model_name=model_name,
                embedding_dimension=embedding_dimension,
            )

        except Exception:
            if document_created:
                try:
                    self.repository.delete(document_id)
                except Exception:
                    logger.exception(
                        "Failed to roll back document metadata %s",
                        document_id,
                    )

            try:
                self.storage.delete_document(
                    document_id,
                    extension,
                )
            except Exception:
                logger.exception(
                    "Failed to clean up document files %s",
                    document_id,
                )

            logger.exception(
                "Failed to persist document, chunks and embeddings %s",
                document_id,
            )

            raise

        logger.info(
            "Document %s uploaded with %s chunks and embeddings",
            document_id,
            len(chunks),
        )

        return record

    def list_documents(self) -> list[dict[str, Any]]:
        return self.repository.get_all()

    def get_document(
        self,
        document_id: UUID,
    ) -> dict[str, Any] | None:
        record = self.repository.get_by_id(document_id)

        if record is None:
            return None

        record["extracted_text"] = (
            self.storage.read_extracted_text(document_id)
        )

        return record

    def get_document_chunks(
        self,
        document_id: UUID,
    ) -> list[dict[str, Any]]:
        record = self.repository.get_by_id(document_id)

        if record is None:
            return []

        return self.chunk_repository.get_by_document(
            document_id
        )

    def get_document_chunk_count(
        self,
        document_id: UUID,
    ) -> int:
        return self.chunk_repository.count_by_document(
            document_id
        )

    def get_document_embedding_count(
        self ,
        document_id: UUID,
    ) -> int:
        return self.embedding_repository.count_by_document(
            str(document_id)
        )

    def delete_document(
        self,
        document_id: UUID,
    ) -> bool:
        record = self.repository.get_by_id(document_id)

        if record is None:
            return False

        deleted = self.repository.delete(document_id)

        if deleted:
            self.storage.delete_document(
                document_id,
                record["storage_extension"],
            )

        return deleted
