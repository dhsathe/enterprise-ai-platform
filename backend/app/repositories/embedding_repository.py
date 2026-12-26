
import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4


class EmbeddingRepository:
    """Persists chunk embeddings in SQLite."""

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
                CREATE TABLE IF NOT EXISTS chunk_embeddings (
                    id TEXT PRIMARY KEY,
                    chunk_id TEXT NOT NULL UNIQUE,
                    model_name TEXT NOT NULL,
                    embedding_dimension INTEGER NOT NULL,
                    embedding_json TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (chunk_id)
                        REFERENCES document_chunks(id)
                        ON DELETE CASCADE
                )
                """
            )

            connection.execute(
                """
                CREATE INDEX IF NOT EXISTS
                idx_chunk_embeddings_chunk_id
                ON chunk_embeddings(chunk_id)
                """
            )

    def create_many(
        self,
        chunk_ids: list[str],
        embeddings: list[list[float]],
        model_name: str,
        embedding_dimension: int,
    ) -> None:
        if len(chunk_ids) != len(embeddings):
            raise ValueError(
                "The number of chunk IDs must match "
                "the number of embeddings."
            )

        if embedding_dimension <= 0:
            raise ValueError(
                "Embedding dimension must be greater than zero."
            )

        if not chunk_ids:
            return

        if any(
            len(embedding) != embedding_dimension
            for embedding in embeddings
        ):
            raise ValueError(
                "One or more embeddings have an invalid dimension."
            )

        created_at = datetime.now(timezone.utc).isoformat()

        records = [
            (
                str(uuid4()),
                chunk_id,
                model_name,
                embedding_dimension,
                json.dumps(embedding, allow_nan=False),
                created_at,
            )
            for chunk_id, embedding in zip(
                chunk_ids,
                embeddings,
                strict=True,
            )
        ]

        with self._connect() as connection:
            connection.executemany(
                """
                INSERT INTO chunk_embeddings (
                    id,
                    chunk_id,
                    model_name,
                    embedding_dimension,
                    embedding_json,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                records,
            )

    def count_by_document(self, document_id: str) -> int:
        with self._connect() as connection:
            row = connection.execute(
                """
                SELECT COUNT(*) AS total
                FROM chunk_embeddings AS embeddings
                INNER JOIN document_chunks AS chunks
                    ON chunks.id = embeddings.chunk_id
                WHERE chunks.document_id = ?
                """,
                (document_id,),
            ).fetchone()

        return int(row["total"])
