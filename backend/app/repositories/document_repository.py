
import sqlite3
from pathlib import Path
from typing import Any
from uuid import UUID


class DocumentRepository:
    def __init__(self, database_path: Path) -> None:
        self.database_path = database_path

        self.database_path.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

        self._initialize_database()

    def _connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self.database_path)
        connection.row_factory = sqlite3.Row

        # Required for SQLite foreign-key cascade operations.
        connection.execute("PRAGMA foreign_keys = ON")

        return connection

    def _initialize_database(self) -> None:
        with self._connect() as connection:
            connection.execute(
                """
                CREATE TABLE IF NOT EXISTS documents (
                    id TEXT PRIMARY KEY,
                    filename TEXT NOT NULL,
                    file_type TEXT NOT NULL,
                    content_type TEXT NOT NULL,
                    size_bytes INTEGER NOT NULL,
                    status TEXT NOT NULL,
                    extracted_characters INTEGER NOT NULL,
                    created_at TEXT NOT NULL,
                    storage_extension TEXT NOT NULL
                )
                """
            )

    def create(self, document: dict[str, Any]) -> None:
        with self._connect() as connection:
            connection.execute(
                """
                INSERT INTO documents (
                    id,
                    filename,
                    file_type,
                    content_type,
                    size_bytes,
                    status,
                    extracted_characters,
                    created_at,
                    storage_extension
                )
                VALUES (
                    :id,
                    :filename,
                    :file_type,
                    :content_type,
                    :size_bytes,
                    :status,
                    :extracted_characters,
                    :created_at,
                    :storage_extension
                )
                """,
                document,
            )

    def get_by_id(
        self,
        document_id: UUID,
    ) -> dict[str, Any] | None:
        with self._connect() as connection:
            row = connection.execute(
                """
                SELECT *
                FROM documents
                WHERE id = ?
                """,
                (str(document_id),),
            ).fetchone()

        return dict(row) if row else None

    def get_all(self) -> list[dict[str, Any]]:
        with self._connect() as connection:
            rows = connection.execute(
                """
                SELECT *
                FROM documents
                ORDER BY created_at DESC
                """
            ).fetchall()

        return [dict(row) for row in rows]

    def delete(self, document_id: UUID) -> bool:
        with self._connect() as connection:
            cursor = connection.execute(
                """
                DELETE FROM documents
                WHERE id = ?
                """,
                (str(document_id),),
            )

        return cursor.rowcount > 0
