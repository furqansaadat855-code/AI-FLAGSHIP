import { useState } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";

import Layout from "./components/Layout.jsx";
import Chat from "./pages/Chat.jsx";
import Upload from "./pages/Upload.jsx";
import theme from "./theme.js";

export default function App() {
  const [activePage, setActivePage] = useState("upload");

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Layout activePage={activePage} onNavigate={setActivePage}>
        {activePage === "upload" ? (
          <Upload onUploadComplete={() => setActivePage("chat")} />
        ) : (
          <Chat />
        )}
      </Layout>
    </ThemeProvider>
  );
}
