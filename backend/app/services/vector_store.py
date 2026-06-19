from dataclasses import dataclass
from math import sqrt
from uuid import uuid4


@dataclass(frozen=True)
class StoredChunk:
    chunk_id: str
    document_id: str
    filename: str
    content: str
    embedding: list[float]
    metadata: dict[str, str | int]


@dataclass(frozen=True)
class SearchResult:
    chunk: StoredChunk
    score: float


class InMemoryVectorStore:
    """Small FAISS-like store that supports cosine similarity search."""

    def __init__(self) -> None:
        self._chunks: list[StoredChunk] = []

    def add_document(
        self,
        *,
        document_id: str,
        filename: str,
        chunks: list[str],
        embeddings: list[list[float]],
    ) -> None:
        for index, (content, embedding) in enumerate(zip(chunks, embeddings, strict=True)):
            self._chunks.append(
                StoredChunk(
                    chunk_id=str(uuid4()),
                    document_id=document_id,
                    filename=filename,
                    content=content,
                    embedding=embedding,
                    metadata={"chunk_index": index},
                )
            )

    def search(self, query_embedding: list[float], top_k: int = 4) -> list[SearchResult]:
        ranked = [
            SearchResult(chunk=chunk, score=self._cosine_similarity(query_embedding, chunk.embedding))
            for chunk in self._chunks
        ]
        ranked.sort(key=lambda result: result.score, reverse=True)
        return ranked[:top_k]

    def document_summaries(self) -> list[dict[str, str | int]]:
        documents: dict[str, dict[str, str | int]] = {}
        for chunk in self._chunks:
            if chunk.document_id not in documents:
                documents[chunk.document_id] = {
                    "document_id": chunk.document_id,
                    "filename": chunk.filename,
                    "chunk_count": 0,
                }
            documents[chunk.document_id]["chunk_count"] = int(documents[chunk.document_id]["chunk_count"]) + 1

        return list(documents.values())

    def clear(self) -> None:
        self._chunks.clear()

    def _cosine_similarity(self, left: list[float], right: list[float]) -> float:
        dot_product = sum(left_value * right_value for left_value, right_value in zip(left, right, strict=True))
        left_norm = sqrt(sum(value * value for value in left))
        right_norm = sqrt(sum(value * value for value in right))

        if left_norm == 0 or right_norm == 0:
            return 0.0

        return dot_product / (left_norm * right_norm)
