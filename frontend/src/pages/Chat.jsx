import { useState } from "react";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import SourceRoundedIcon from "@mui/icons-material/SourceRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { askQuestion } from "../api/client.js";

const starterQuestions = [
  "What is this document about?",
  "How does the RAG pipeline work?",
  "Which source chunks support the answer?",
];

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      content: "Upload a PDF, then ask me questions. I will answer using retrieved source chunks.",
      sources: [],
    },
  ]);
  const [question, setQuestion] = useState("");
  const [topK, setTopK] = useState(4);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function submitQuestion(nextQuestion = question) {
    const trimmedQuestion = nextQuestion.trim();
    if (!trimmedQuestion) {
      return;
    }

    const userMessage = {
      id: createMessageId(),
      role: "user",
      content: trimmedQuestion,
      sources: [],
    };

    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setQuestion("");
    setError("");
    setIsLoading(true);

    try {
      const payload = await askQuestion(trimmedQuestion, Number(topK));
      const assistantMessage = {
        id: createMessageId(),
        role: "assistant",
        content: payload.answer,
        sources: payload.sources,
      };
      setMessages((currentMessages) => [...currentMessages, assistantMessage]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    submitQuestion();
  }

  const sources = latestSources(messages);

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 380px" },
        gap: 3,
        alignItems: "start",
      }}
    >
      <Card component="section" sx={{ overflow: "hidden" }}>
        {isLoading ? <LinearProgress /> : null}
        <CardContent sx={{ p: 0 }}>
          <Stack sx={{ minHeight: { xs: 620, md: 720 } }}>
            <Box sx={{ p: { xs: 3, md: 4 }, borderBottom: "1px solid", borderColor: "divider" }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between" }}>
                <Box>
                  <Chip
                    icon={<ChatBubbleOutlineRoundedIcon />}
                    label="Document Chat"
                    color="primary"
                    sx={{ mb: 1.5, fontWeight: 800 }}
                  />
                  <Typography variant="h4">Ask questions about your PDFs</Typography>
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Answers are generated from retrieved chunks and include source metadata.
                  </Typography>
                </Box>

                <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 132 } }}>
                  <InputLabel id="top-k-label">Top K</InputLabel>
                  <Select
                    labelId="top-k-label"
                    value={topK}
                    label="Top K"
                    onChange={(event) => setTopK(event.target.value)}
                    startAdornment={<TuneRoundedIcon color="action" sx={{ mr: 1 }} />}
                  >
                    {[2, 3, 4, 5, 6].map((value) => (
                      <MenuItem key={value} value={value}>
                        {value}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
            </Box>

            <Stack spacing={2.5} sx={{ flex: 1, overflowY: "auto", p: { xs: 2, sm: 3, md: 4 } }}>
              {messages.map((message) => (
                <Stack
                  key={message.id}
                  direction="row"
                  spacing={1.5}
                  sx={{
                    alignItems: "flex-start",
                    justifyContent: message.role === "user" ? "flex-end" : "flex-start",
                  }}
                >
                  {message.role === "assistant" ? (
                    <Avatar sx={{ bgcolor: "primary.main" }}>
                      <AutoAwesomeRoundedIcon fontSize="small" />
                    </Avatar>
                  ) : null}

                  <Paper
                    elevation={0}
                    sx={{
                      maxWidth: { xs: "86%", sm: "78%" },
                      p: 2.25,
                      color: message.role === "user" ? "white" : "text.primary",
                      bgcolor: message.role === "user" ? "primary.main" : "grey.50",
                      border: message.role === "user" ? "none" : "1px solid",
                      borderColor: "divider",
                      borderRadius: message.role === "user" ? "26px 26px 6px 26px" : "26px 26px 26px 6px",
                    }}
                  >
                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.75 }}>
                      {message.content}
                    </Typography>

                    {message.sources?.length > 0 ? (
                      <Chip
                        size="small"
                        icon={<SourceRoundedIcon />}
                        label={`${message.sources.length} sources used`}
                        color="primary"
                        variant="outlined"
                        sx={{ mt: 1.5, bgcolor: "white", fontWeight: 800 }}
                      />
                    ) : null}
                  </Paper>
                </Stack>
              ))}

              {isLoading ? (
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                  <Avatar sx={{ bgcolor: "primary.main" }}>
                    <AutoAwesomeRoundedIcon fontSize="small" />
                  </Avatar>
                  <Paper elevation={0} sx={{ p: 2, bgcolor: "grey.50", border: "1px solid", borderColor: "divider" }}>
                    <Typography variant="body2" color="text.secondary">
                      Retrieving chunks and calling mock LLM...
                    </Typography>
                  </Paper>
                </Stack>
              ) : null}
            </Stack>

            <Box
              sx={{
                position: "sticky",
                bottom: 0,
                p: { xs: 2, sm: 3 },
                borderTop: "1px solid",
                borderColor: "divider",
                bgcolor: "rgba(255,255,255,0.96)",
                backdropFilter: "blur(14px)",
              }}
            >
              <Stack spacing={2}>
                {error ? <Alert severity="error">{error}</Alert> : null}

                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  {starterQuestions.map((starterQuestion) => (
                    <Chip
                      key={starterQuestion}
                      label={starterQuestion}
                      clickable
                      disabled={isLoading}
                      variant="outlined"
                      onClick={() => submitQuestion(starterQuestion)}
                      sx={{ bgcolor: "white", fontWeight: 700 }}
                    />
                  ))}
                </Stack>

                <Box component="form" onSubmit={handleSubmit}>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-end" }}>
                    <TextField
                      value={question}
                      onChange={(event) => setQuestion(event.target.value)}
                      placeholder="Ask a question about the uploaded PDF..."
                      fullWidth
                      multiline
                      minRows={2}
                      maxRows={5}
                    />
                    <IconButton
                      type="submit"
                      disabled={isLoading || !question.trim()}
                      color="primary"
                      sx={{
                        width: 56,
                        height: 56,
                        color: "white",
                        bgcolor: "primary.main",
                        "&:hover": { bgcolor: "primary.dark" },
                        "&.Mui-disabled": { bgcolor: "action.disabledBackground" },
                      }}
                    >
                      <SendRoundedIcon />
                    </IconButton>
                  </Stack>
                </Box>
              </Stack>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Card component="aside" sx={{ position: { lg: "sticky" }, top: { lg: 112 } }}>
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Stack spacing={3}>
            <Box>
              <Chip icon={<SourceRoundedIcon />} label="Retrieval" color="primary" sx={{ mb: 1.5, fontWeight: 800 }} />
              <Typography variant="h5">Sources Used</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.75 }}>
                The latest assistant answer is grounded in these retrieved chunks.
              </Typography>
            </Box>

            <Divider />

            {sources.length === 0 ? (
              <Paper elevation={0} sx={{ p: 3, bgcolor: "grey.50", textAlign: "center" }}>
                <SourceRoundedIcon color="disabled" sx={{ fontSize: 44, mb: 1 }} />
                <Typography fontWeight={900}>No sources yet</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                  Ask a question after uploading a PDF and citations will appear here.
                </Typography>
              </Paper>
            ) : (
              <Stack spacing={1.5}>
                {sources.map((source, index) => (
                  <Paper
                    key={source.chunk_id}
                    elevation={0}
                    sx={{
                      p: 2,
                      border: "1px solid",
                      borderColor: "divider",
                      bgcolor: "grey.50",
                    }}
                  >
                    <Stack direction="row" spacing={1.5} sx={{ justifyContent: "space-between" }}>
                      <Typography fontWeight={900}>Source {index + 1}</Typography>
                      <Chip size="small" label={`score ${source.score}`} color="primary" variant="outlined" />
                    </Stack>
                    <Typography variant="caption" color="text.secondary" fontWeight={800}>
                      {source.filename}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mt: 1.25,
                        display: "-webkit-box",
                        overflow: "hidden",
                        WebkitBoxOrient: "vertical",
                        WebkitLineClamp: 6,
                        lineHeight: 1.65,
                      }}
                    >
                      {source.content}
                    </Typography>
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

function latestSources(messages) {
  const latestAssistantMessage = [...messages]
    .reverse()
    .find((message) => message.role === "assistant" && message.sources?.length > 0);

  return latestAssistantMessage?.sources ?? [];
}

function createMessageId() {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
