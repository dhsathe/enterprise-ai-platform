
from pathlib import Path
from uuid import UUID


class LocalStorage:
    def __init__(self, storage_dir: Path) -> None:
        self.storage_dir = storage_dir
        self.original_dir = storage_dir / "original"
        self.extracted_dir = storage_dir / "extracted"

        self.original_dir.mkdir(parents=True, exist_ok=True)
        self.extracted_dir.mkdir(parents=True, exist_ok=True)

    def save_original(
        self,
        document_id: UUID,
        extension: str,
        content: bytes,
    ) -> Path:
        destination = self.original_dir / f"{document_id}{extension}"
        temporary = destination.with_suffix(
            destination.suffix + ".tmp"
        )

        try:
            temporary.write_bytes(content)
            temporary.replace(destination)
        finally:
            if temporary.exists():
                temporary.unlink()

        return destination

    def save_extracted_text(
        self,
        document_id: UUID,
        text: str,
    ) -> Path:
        destination = self.extracted_dir / f"{document_id}.txt"
        temporary = destination.with_suffix(".txt.tmp")

        try:
            temporary.write_text(text, encoding="utf-8")
            temporary.replace(destination)
        finally:
            if temporary.exists():
                temporary.unlink()

        return destination

    def read_extracted_text(self, document_id: UUID) -> str:
        path = self.extracted_dir / f"{document_id}.txt"
        return path.read_text(encoding="utf-8")

    def delete_document(
        self,
        document_id: UUID,
        extension: str,
    ) -> None:
        original = self.original_dir / f"{document_id}{extension}"
        extracted = self.extracted_dir / f"{document_id}.txt"

        original.unlink(missing_ok=True)
        extracted.unlink(missing_ok=True)
