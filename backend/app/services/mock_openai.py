from app.services.vector_store import SearchResult


class MockOpenAIService:
    """Pretends to call a chat completion API while remaining fully local."""

    async def generate_answer(self, question: str, retrieved_chunks: list[SearchResult]) -> str:
        if not retrieved_chunks:
            return (
                "I do not have any indexed document context yet. Upload a PDF first, "
                "then ask a question about its contents."
            )

        context_preview = " ".join(result.chunk.content for result in retrieved_chunks[:2])
        trimmed_context = context_preview[:520].strip()

        return (
            f"Mock AI answer for: \"{question}\". Based on the retrieved document context, "
            f"the relevant material says: {trimmed_context} "
            "In a production deployment, this step would send the retrieved context and "
            "question to a real LLM with instructions to answer only from cited sources."
        )
