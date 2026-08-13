"use client";

import { useEffect } from "react";

// Catches errors thrown by the root layout itself, where app/error.tsx
// can't help (it renders INSIDE the layout, so a layout-level error
// takes it down too). Per Next.js convention this replaces the entire
// document, so it has to render its own <html>/<body> -- it can't rely
// on the root layout that just failed.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", padding: "24px" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "8px" }}>
            Something went wrong
          </h1>
          <p style={{ color: "#6b7280", marginBottom: "16px" }}>
            An unexpected error occurred. Please try again.
          </p>
          <button
            onClick={reset}
            style={{
              padding: "8px 16px",
              borderRadius: "6px",
              backgroundColor: "#111827",
              color: "#ffffff",
              border: "none",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
