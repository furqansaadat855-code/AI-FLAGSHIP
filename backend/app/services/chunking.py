import re


class ChunkingService:
    """Splits extracted document text into overlapping chunks."""

    def __init__(self, chunk_size: int = 420, overlap: int = 80) -> None:
        self.chunk_size = chunk_size
        self.overlap = overlap

    def split_text(self, text: str) -> list[str]:
        normalized_text = re.sub(r"\s+", " ", text).strip()
        if not normalized_text:
            return []

        chunks: list[str] = []
        start = 0

        while start < len(normalized_text):
            end = min(start + self.chunk_size, len(normalized_text))
            chunks.append(normalized_text[start:end].strip())

            if end == len(normalized_text):
                break

            start = max(0, end - self.overlap)

        return chunks
