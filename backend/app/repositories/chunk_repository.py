
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from uuid import UUID, uuid4

from app.services.text_chunker import TextChunk


class ChunkRepository:
    """Persists document chunks in the SQLite database."""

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
        connection.execute("PRAGMA foreign_keys = ON")
        return connection

    def _initialize_database(self) -> None:
        with self._connect() as connection:
            connection.execute(
                """
                CREATE TABLE IF NOT EXISTS document_chunks (
                    id TEXT PRIMARY KEY,
                    document_id TEXT NOT NULL,
                    chunk_index INTEGER NOT NULL,
                    chunk_text TEXT NOT NULL,
                    start_char INTEGER NOT NULL,
                    end_char INTEGER NOT NULL,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (document_id)
                        REFERENCES documents(id)
                        ON DELETE CASCADE,
                    UNIQUE (document_id, chunk_index)
                )
                """
            )

            connection.execute(
                """
                CREATE INDEX IF NOT EXISTS
                idx_document_chunks_document_id
                ON document_chunks(document_id)
                """
            )

    def create_many(
        self,
        document_id: UUID,
        chunks: list[TextChunk],
    ) -> list[str]:
        if not chunks:
            return []

        created_at = datetime.now(timezone.utc).isoformat()

        records = [
            (
                str(uuid4()),
                str(document_id),
                chunk.chunk_index,
                chunk.text,
                chunk.start_char,
                chunk.end_char,
                created_at,
            )
            for chunk in chunks
        ]

        with self._connect() as connection:
            connection.executemany(
                """
                INSERT INTO document_chunks (
                    id,
                    document_id,
                    chunk_index,
                    chunk_text,
                    start_char,
                    end_char,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                records,
            )

        return [record[0] for record in records]

    def get_by_document(
        self,
        document_id: UUID,
    ) -> list[dict[str, object]]:
        with self._connect() as connection:
            rows = connection.execute(
                """
                SELECT *
                FROM document_chunks
                WHERE document_id = ?
                ORDER BY chunk_index ASC
                """,
                (str(document_id),),
            ).fetchall()

        return [dict(row) for row in rows]

    def count_by_document(
        self,
        document_id: UUID,
    ) -> int:
        with self._connect() as connection:
            row = connection.execute(
                """
                SELECT COUNT(*) AS total
                FROM document_chunks
                WHERE document_id = ?
                """,
                (str(document_id),),
            ).fetchone()

        return int(row["total"])

    def delete_by_document(
        self,
        document_id: UUID,
    ) -> int:
        with self._connect() as connection:
            cursor = connection.execute(
                """
                DELETE FROM document_chunks
                WHERE document_id = ?
                """,
                (str(document_id),),
            )

        return cursor.rowcount
