import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Paper,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

const navigationItems = [
  { id: "upload", label: "Upload", icon: <CloudUploadOutlinedIcon fontSize="small" /> },
  { id: "chat", label: "Chat", icon: <ChatBubbleOutlineRoundedIcon fontSize="small" /> },
];

export default function Layout({ activePage, onNavigate, children }) {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(37, 99, 235, 0.16), transparent 34rem), #f5f7fb",
      }}
    >
      <AppBar position="sticky" color="transparent" elevation={0} sx={{ backdropFilter: "blur(18px)" }}>
        <Toolbar sx={{ borderBottom: "1px solid rgba(148, 163, 184, 0.24)" }}>
          <Container maxWidth="xl" disableGutters>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{
                alignItems: { xs: "stretch", sm: "center" },
                justifyContent: "space-between",
                py: { xs: 1.5, sm: 1 },
              }}
            >
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <Paper
                  elevation={0}
                  sx={{
                    display: "grid",
                    width: 44,
                    height: 44,
                    placeItems: "center",
                    color: "white",
                    background: "linear-gradient(135deg, #2563eb, #7c3aed)",
                  }}
                >
                  <AutoAwesomeRoundedIcon />
                </Paper>
                <Box>
                  <Typography variant="overline" color="primary.main" fontWeight={800}>
                    RAG SaaS Demo
                  </Typography>
                  <Typography variant={isSmallScreen ? "h6" : "h5"} fontWeight={900}>
                    AI Knowledge Assistant
                  </Typography>
                </Box>
              </Stack>

              <Paper
                component="nav"
                elevation={0}
                sx={{
                  display: "flex",
                  gap: 0.75,
                  p: 0.75,
                  bgcolor: "rgba(255,255,255,0.78)",
                  border: "1px solid rgba(148, 163, 184, 0.24)",
                  borderRadius: 999,
                }}
              >
                {navigationItems.map((item) => (
                  <Button
                    key={item.id}
                    startIcon={item.icon}
                    fullWidth={isSmallScreen}
                    variant={activePage === item.id ? "contained" : "text"}
                    color={activePage === item.id ? "primary" : "inherit"}
                    onClick={() => onNavigate(item.id)}
                    sx={{ px: { xs: 2, sm: 3 }, color: activePage === item.id ? "white" : "text.secondary" }}
                  >
                    {item.label}
                  </Button>
                ))}
              </Paper>
            </Stack>
          </Container>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={{ xs: 3, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              overflow: "hidden",
              p: { xs: 3, md: 5 },
              border: "1px solid rgba(148, 163, 184, 0.22)",
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.96), rgba(239,246,255,0.9))",
            }}
          >
            <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ alignItems: "center" }}>
              <Box sx={{ flex: 1 }}>
                <Chip
                  icon={<AutoAwesomeRoundedIcon />}
                  label="Mock APIs, production-style RAG architecture"
                  color="primary"
                  variant="outlined"
                  sx={{ mb: 2, fontWeight: 700, bgcolor: "white" }}
                />
                <Typography variant={isSmallScreen ? "h4" : "h3"} sx={{ maxWidth: 760 }}>
                  Upload PDFs, retrieve the right context, and chat with cited answers.
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 760, fontSize: 17 }}>
                  A polished local SaaS demo with fake embeddings, cosine search, mock LLM responses,
                  and a responsive interface built with Material UI.
                </Typography>
              </Box>

              <Stack direction="row" spacing={1.5} sx={{ width: { xs: "100%", md: "auto" } }}>
                {[
                  ["PDF", "Upload"],
                  ["Top-K", "Search"],
                  ["Mock", "LLM"],
                ].map(([value, label]) => (
                  <Paper
                    key={label}
                    elevation={0}
                    sx={{
                      flex: 1,
                      minWidth: { md: 108 },
                      p: 2,
                      textAlign: "center",
                      border: "1px solid rgba(148, 163, 184, 0.24)",
                      bgcolor: "white",
                    }}
                  >
                    <Typography variant="h6" fontWeight={900}>
                      {value}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      {label}
                    </Typography>
                  </Paper>
                ))}
              </Stack>
            </Stack>
          </Paper>

          {children}
        </Stack>
      </Container>
    </Box>
  );
}
