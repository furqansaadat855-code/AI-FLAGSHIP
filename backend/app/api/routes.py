from fastapi import APIRouter, File, HTTPException, UploadFile, status

from app.models.schemas import ChatRequest, ChatResponse, DocumentsResponse, UploadResponse
from app.services.rag_pipeline import rag_pipeline


router = APIRouter()


@router.post("/documents/upload", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(file: UploadFile = File(...)) -> UploadResponse:
    if not file.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="A filename is required.")

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only PDF uploads are supported.")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")

    document = rag_pipeline.index_document(file.filename, file_bytes)
    return UploadResponse(document=document, message="Document indexed successfully.")


@router.get("/documents", response_model=DocumentsResponse)
async def list_documents() -> DocumentsResponse:
    return DocumentsResponse(documents=rag_pipeline.list_documents())


@router.delete("/documents", status_code=status.HTTP_204_NO_CONTENT)
async def clear_documents() -> None:
    rag_pipeline.clear_documents()


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    return await rag_pipeline.answer_question(request.question, top_k=request.top_k)
