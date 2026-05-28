import React from "react";
import ReactDOM from "react-dom/client";

import App from "@/App";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { MotionProvider } from "@/components/MotionProvider";
import "@/index.css";

// J0: default theme; stealth sets data-theme on <html> in Week 2+
document.documentElement.dataset.theme = "olvido";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <MotionProvider>
        <App />
      </MotionProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
