# AI Knowledge Assistant (RAG System)

A production-style full-stack AI SaaS demo where users upload PDF files and chat with them using a Retrieval-Augmented Generation workflow.

The app is intentionally built with mock AI services, fake embeddings, dummy PDF extraction, and an in-memory vector store so it can run locally without paid APIs while still following a real production architecture.

![AI Knowledge Assistant dashboard](docs/images/ai-knowledge-assistant-dashboard.png)

## Highlights

- PDF upload and indexing flow
- Simulated PDF text extraction
- Chunking service for document splitting
- Deterministic fake embeddings
- FAISS-like in-memory vector search with cosine similarity
- RAG pipeline that retrieves top chunks and returns cited answers
- Mock OpenAI service layer with production-style boundaries
- Responsive React UI built with Material UI
- Chat history with source cards and similarity scores

## Tech Stack

- Backend: Python, FastAPI, Pydantic
- AI Layer: Mock OpenAI service, fake embeddings, RAG orchestration
- Vector Store: In-memory cosine similarity search
- Frontend: React, Vite, Material UI

## Architecture

```text
backend/
  app/
    api/
      routes.py
    models/
      schemas.py
    services/
      chunking.py
      document_parser.py
      embeddings.py
      mock_openai.py
      rag_pipeline.py
      vector_store.py

frontend/
  src/
    api/
      client.js
    components/
      Layout.jsx
    pages/
      Chat.jsx
      Upload.jsx
    theme.js
```

## Run Locally

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend runs at `http://localhost:8000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## API Endpoints

- `POST /api/documents/upload` uploads and indexes a PDF
- `GET /api/documents` lists indexed documents
- `POST /api/chat` asks a question and returns an answer with sources
- `DELETE /api/documents` clears the in-memory vector store

## Mock AI Notes

- Uploaded PDF bytes are not parsed by a paid or external PDF service.
- The backend creates realistic dummy extracted text based on the file name and size.
- Embeddings are deterministic pseudo-random vectors generated from text hashes.
- Vector search simulates a FAISS-style retrieval layer.
- The mock LLM returns synthesized responses using retrieved chunks and source metadata.

## Repository

GitHub: [furqansaadat855-code/AI-FLAGSHIP-](https://github.com/furqansaadat855-code/AI-FLAGSHIP-)
