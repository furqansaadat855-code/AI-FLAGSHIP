from textwrap import dedent


class DocumentParser:
    """Simulates PDF text extraction behind a production-style service boundary."""

    def extract_text(self, filename: str, file_bytes: bytes) -> str:
        file_size_kb = max(1, len(file_bytes) // 1024)
        normalized_name = filename.rsplit(".", 1)[0].replace("_", " ").replace("-", " ")

        return dedent(
            f"""
            Document title: {normalized_name}

            This is simulated extracted text for {filename}. In a production system this
            service would call a PDF parser such as PyMuPDF, pypdf, or an OCR pipeline.

            The document describes knowledge management workflows, retrieval augmented
            generation, semantic search, chunking strategies, embeddings, and source
            grounded AI assistant responses. The uploaded file is approximately
            {file_size_kb} KB.

            Important concepts include indexing documents, creating embeddings for each
            text chunk, storing those embeddings in a vector database, retrieving the
            most relevant chunks for a user question, and asking a language model to
            answer only from the provided context.

            A robust implementation should track source metadata, return citations,
            handle empty documents, validate uploads, and keep user conversations
            auditable. This mock project keeps those boundaries visible while avoiding
            paid API calls.
            """
        ).strip()
