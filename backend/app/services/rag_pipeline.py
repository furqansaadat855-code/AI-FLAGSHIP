from uuid import uuid4

from app.models.schemas import ChatResponse, DocumentSummary, Source
from app.services.chunking import ChunkingService
from app.services.document_parser import DocumentParser
from app.services.embeddings import EmbeddingService
from app.services.mock_openai import MockOpenAIService
from app.services.vector_store import InMemoryVectorStore


class RAGPipeline:
    """Coordinates parsing, chunking, embedding, retrieval, and generation."""

    def __init__(
        self,
        *,
        parser: DocumentParser,
        chunker: ChunkingService,
        embeddings: EmbeddingService,
        vector_store: InMemoryVectorStore,
        llm: MockOpenAIService,
    ) -> None:
        self.parser = parser
        self.chunker = chunker
        self.embeddings = embeddings
        self.vector_store = vector_store
        self.llm = llm

    def index_document(self, filename: str, file_bytes: bytes) -> DocumentSummary:
        document_id = str(uuid4())
        extracted_text = self.parser.extract_text(filename, file_bytes)
        chunks = self.chunker.split_text(extracted_text)
        chunk_embeddings = self.embeddings.embed_many(chunks)

        self.vector_store.add_document(
            document_id=document_id,
            filename=filename,
            chunks=chunks,
            embeddings=chunk_embeddings,
        )

        return DocumentSummary(
            document_id=document_id,
            filename=filename,
            chunk_count=len(chunks),
        )

    async def answer_question(self, question: str, top_k: int = 4) -> ChatResponse:
        query_embedding = self.embeddings.embed_text(question)
        retrieved_chunks = self.vector_store.search(query_embedding, top_k=top_k)
        answer = await self.llm.generate_answer(question, retrieved_chunks)

        sources = [
            Source(
                chunk_id=result.chunk.chunk_id,
                document_id=result.chunk.document_id,
                filename=result.chunk.filename,
                content=result.chunk.content,
                score=round(result.score, 4),
            )
            for result in retrieved_chunks
        ]

        return ChatResponse(answer=answer, sources=sources)

    def list_documents(self) -> list[DocumentSummary]:
        return [DocumentSummary(**summary) for summary in self.vector_store.document_summaries()]

    def clear_documents(self) -> None:
        self.vector_store.clear()


rag_pipeline = RAGPipeline(
    parser=DocumentParser(),
    chunker=ChunkingService(),
    embeddings=EmbeddingService(),
    vector_store=InMemoryVectorStore(),
    llm=MockOpenAIService(),
)
