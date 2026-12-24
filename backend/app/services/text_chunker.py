
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class TextChunk:
    """Represents one section of an extracted document."""

    chunk_index: int
    text: str
    start_char: int
    end_char: int


def _find_boundary(
    text: str,
    start: int,
    target_end: int,
    minimum_end: int,
) -> int:
    """
    Find a natural text boundary near the target end.

    Prefer paragraph, line, sentence or word boundaries
    rather than cutting through a word.
    """

    boundary_candidates = (
        text.rfind("\n\n", minimum_end, target_end),
        text.rfind("\n", minimum_end, target_end),
        text.rfind(". ", minimum_end, target_end),
        text.rfind("? ", minimum_end, target_end),
        text.rfind("! ", minimum_end, target_end),
        text.rfind(" ", minimum_end, target_end),
    )

    valid_boundaries = [
        position
        for position in boundary_candidates
        if position > start
    ]

    if not valid_boundaries:
        return target_end

    boundary = max(valid_boundaries)

    # Include the boundary character(s) in the current chunk.
    if text.startswith("\n\n", boundary):
        return boundary + 2

    return boundary + 1


def chunk_text(
    text: str,
    chunk_size: int = 1200,
    chunk_overlap: int = 200,
) -> list[TextChunk]:
    """
    Divide extracted document text into overlapping chunks.

    Args:
        text: Extracted document content.
        chunk_size: Maximum target characters per chunk.
        chunk_overlap: Characters shared between consecutive chunks.

    Returns:
        Ordered list of TextChunk objects.
    """

    if chunk_size <= 0:
        raise ValueError("chunk_size must be greater than zero.")

    if chunk_overlap < 0:
        raise ValueError("chunk_overlap cannot be negative.")

    if chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap must be smaller than chunk_size.")

    if not text or not text.strip():
        return []

    chunks: list[TextChunk] = []
    text_length = len(text)
    start = 0
    chunk_index = 0

    while start < text_length:
        target_end = min(start + chunk_size, text_length)

        if target_end == text_length:
            end = text_length
        else:
            minimum_end = start + int(chunk_size * 0.65)

            end = _find_boundary(
                text=text,
                start=start,
                target_end=target_end,
                minimum_end=minimum_end,
            )

        chunk_content = text[start:end].strip()

        if chunk_content:
            chunks.append(
                TextChunk(
                    chunk_index=chunk_index,
                    text=chunk_content,
                    start_char=start,
                    end_char=end,
                )
            )
            chunk_index += 1

        if end >= text_length:
            break

        next_start = max(start + 1, end - chunk_overlap)

        # Avoid starting the next chunk in the middle of a word.
        while (
            next_start < end
            and next_start > 0
            and not text[next_start - 1].isspace()
            and not text[next_start].isspace()
        ):
            next_start += 1

        start = next_start

    return chunks
