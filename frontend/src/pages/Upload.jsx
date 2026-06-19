import { useEffect, useState } from "react";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import CloudUploadRoundedIcon from "@mui/icons-material/CloudUploadRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FolderOpenRoundedIcon from "@mui/icons-material/FolderOpenRounded";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import { clearDocuments, listDocuments, uploadDocument } from "../api/client.js";

export default function Upload({ onUploadComplete }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function refreshDocuments() {
    const payload = await listDocuments();
    setDocuments(payload.documents);
  }

  useEffect(() => {
    refreshDocuments().catch((requestError) => setError(requestError.message));
  }, []);

  async function handleUpload(event) {
    event.preventDefault();
    setError("");
    setStatus("");

    if (!selectedFile) {
      setError("Choose a PDF file first.");
      return;
    }

    setIsLoading(true);

    try {
      const payload = await uploadDocument(selectedFile);
      setStatus(`${payload.document.filename} indexed with ${payload.document.chunk_count} chunks.`);
      setSelectedFile(null);
      await refreshDocuments();
      onUploadComplete?.();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleClearDocuments() {
    setError("");
    setStatus("");
    setIsLoading(true);

    try {
      await clearDocuments();
      setDocuments([]);
      setStatus("Local vector store cleared.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.15fr) minmax(320px, 0.85fr)" },
        gap: 3,
      }}
    >
      <Card component="section">
        {isLoading ? <LinearProgress /> : null}
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Stack spacing={3}>
            <Box>
              <Chip
                icon={<CloudUploadRoundedIcon />}
                label="Upload PDF"
                color="primary"
                sx={{ mb: 2, fontWeight: 800 }}
              />
              <Typography variant="h4">Index a knowledge document</Typography>
              <Typography color="text.secondary" sx={{ mt: 1.5, maxWidth: 720 }}>
                The backend simulates PDF extraction, chunks the content, creates deterministic
                embeddings, and stores vectors in memory for retrieval.
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleUpload}>
              <Stack spacing={3}>
                <Paper
                  component="label"
                  elevation={0}
                  sx={{
                    display: "flex",
                    minHeight: { xs: 260, sm: 300 },
                    cursor: "pointer",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                    border: "2px dashed",
                    borderColor: selectedFile ? "primary.main" : "divider",
                    bgcolor: selectedFile ? "primary.light" : "rgba(248,250,252,0.9)",
                    p: { xs: 3, sm: 5 },
                    textAlign: "center",
                    transition: "0.2s ease",
                    "&:hover": {
                      borderColor: "primary.main",
                      transform: "translateY(-2px)",
                      boxShadow: "0 18px 45px rgba(37, 99, 235, 0.12)",
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "grid",
                      width: 72,
                      height: 72,
                      placeItems: "center",
                      borderRadius: "50%",
                      color: "primary.main",
                      bgcolor: "white",
                      boxShadow: "0 12px 32px rgba(37, 99, 235, 0.18)",
                    }}
                  >
                    {selectedFile ? <CheckCircleOutlineRoundedIcon fontSize="large" /> : <CloudUploadRoundedIcon fontSize="large" />}
                  </Box>

                  <Box>
                    <Typography variant="h6" fontWeight={900}>
                      {selectedFile ? selectedFile.name : "Choose or drag a PDF file"}
                    </Typography>
                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                      Mock extraction keeps the app free to run while preserving real production
                      service boundaries.
                    </Typography>
                  </Box>

                  <Button variant="outlined" component="span" startIcon={<FolderOpenRoundedIcon />}>
                    Browse PDF
                  </Button>

                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    hidden
                    onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                  />
                </Paper>

                {error ? <Alert severity="error">{error}</Alert> : null}
                {status ? <Alert severity="success">{status}</Alert> : null}

                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                  <Button
                    type="submit"
                    size="large"
                    variant="contained"
                    disabled={isLoading}
                    startIcon={<CloudUploadRoundedIcon />}
                    sx={{ minHeight: 48 }}
                  >
                    {isLoading ? "Indexing..." : "Upload and Index"}
                  </Button>
                  <Button
                    type="button"
                    size="large"
                    variant="outlined"
                    color="inherit"
                    onClick={handleClearDocuments}
                    disabled={isLoading || documents.length === 0}
                    startIcon={<DeleteOutlineRoundedIcon />}
                    sx={{ minHeight: 48 }}
                  >
                    Clear Local Index
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Card component="aside">
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Stack spacing={3}>
            <Box>
              <Typography variant="h5">Indexed Documents</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.75 }}>
                Documents currently available to the in-memory vector store.
              </Typography>
            </Box>

            <Divider />

            {documents.length === 0 ? (
              <Paper elevation={0} sx={{ p: 3, bgcolor: "grey.50", textAlign: "center" }}>
                <DescriptionOutlinedIcon color="disabled" sx={{ fontSize: 44, mb: 1 }} />
                <Typography fontWeight={800}>No documents indexed yet</Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 0.75 }}>
                  Upload a PDF to start chatting with source-grounded answers.
                </Typography>
              </Paper>
            ) : (
              <Stack spacing={1.5}>
                {documents.map((document) => (
                  <Paper
                    key={document.document_id}
                    elevation={0}
                    sx={{
                      p: 2,
                      border: "1px solid",
                      borderColor: "divider",
                      transition: "0.2s ease",
                      "&:hover": { borderColor: "primary.main", bgcolor: "primary.light" },
                    }}
                  >
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Box
                        sx={{
                          display: "grid",
                          width: 42,
                          height: 42,
                          placeItems: "center",
                          borderRadius: 3,
                          color: "primary.main",
                          bgcolor: "white",
                        }}
                      >
                        <DescriptionOutlinedIcon />
                      </Box>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography fontWeight={900} noWrap>
                          {document.filename}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {document.chunk_count} chunks indexed
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
