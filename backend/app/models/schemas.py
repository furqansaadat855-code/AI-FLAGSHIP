from pydantic import BaseModel, Field


class DocumentSummary(BaseModel):
    document_id: str
    filename: str
    chunk_count: int


class UploadResponse(BaseModel):
    document: DocumentSummary
    message: str


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=1000)
    top_k: int = Field(default=4, ge=1, le=8)


class Source(BaseModel):
    chunk_id: str
    document_id: str
    filename: str
    content: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[Source]


class DocumentsResponse(BaseModel):
    documents: list[DocumentSummary]
