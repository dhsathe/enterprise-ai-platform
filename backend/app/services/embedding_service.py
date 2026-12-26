
from functools import lru_cache
from typing import Sequence

import numpy as np
from sentence_transformers import SentenceTransformer


DEFAULT_MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
EXPECTED_EMBEDDING_DIMENSION = 384


class EmbeddingService:
    """
    Generates normalized text embeddings using Sentence Transformers.
    """

    def __init__(
        self,
        model_name: str = DEFAULT_MODEL_NAME,
    ) -> None:
        self.model_name = model_name

        # The model is loaded once when the service is initialized.
        # Sentence Transformers automatically selects a supported device.
        self.model = SentenceTransformer(model_name)

        self.embedding_dimension = (
            self.model.get_sentence_embedding_dimension()
        )

        if self.embedding_dimension != EXPECTED_EMBEDDING_DIMENSION:
            raise ValueError(
                "Unexpected embedding dimension: "
                f"{self.embedding_dimension}. "
                f"Expected {EXPECTED_EMBEDDING_DIMENSION}."
            )

    def generate_embeddings(
        self,
        texts: Sequence[str],
        batch_size: int = 32,
    ) -> list[list[float]]:
        """
        Generate normalized embeddings for multiple text inputs.

        Args:
            texts: Text strings to convert into embeddings.
            batch_size: Number of texts processed per batch.

        Returns:
            A list of normalized embedding vectors.
        """

        if batch_size <= 0:
            raise ValueError("batch_size must be greater than zero.")

        if not texts:
            return []

        normalized_texts = [
            text.strip()
            for text in texts
        ]

        if any(not text for text in normalized_texts):
            raise ValueError(
                "Embedding input cannot contain empty text."
            )

        embeddings = self.model.encode(
            normalized_texts,
            batch_size=batch_size,
            show_progress_bar=False,
            convert_to_numpy=True,
            normalize_embeddings=True,
        )

        if not np.isfinite(embeddings).all():
            raise ValueError(
                "Embedding generation returned invalid numerical values."
            )

        return embeddings.astype(np.float32).tolist()

    def generate_embedding(self, text: str) -> list[float]:
        """
        Generate an embedding for a single text input.
        """

        embeddings = self.generate_embeddings([text])

        return embeddings[0]

    def get_model_info(self) -> dict[str, str | int]:
        """
        Return embedding model information.
        """

        return {
            "model_name": self.model_name,
            "embedding_dimension": self.embedding_dimension,
        }


@lru_cache(maxsize=1)
def get_embedding_service() -> EmbeddingService:
    """
    Return a cached embedding service instance.

    This prevents loading the model repeatedly.
    """

    return EmbeddingService()
