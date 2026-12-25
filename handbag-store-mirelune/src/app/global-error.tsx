"use client";

// Last-resort fallback if the root layout itself fails. It replaces the whole
// document, so it carries its own minimal styles.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <title>Something went wrong · Mirelune</title>
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#f6f0e9", color: "#2c2521", fontFamily: "Georgia, serif", textAlign: "center", padding: "24px" }}>
        <div>
          <p style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, letterSpacing: "0.2em", textTransform: "uppercase", color: "#6f5c51" }}>Mirelune</p>
          <h1 style={{ fontSize: "clamp(2.4rem, 7vw, 4.5rem)", fontWeight: 400, margin: "16px 0" }}>One moment, please</h1>
          <p style={{ fontFamily: "system-ui, sans-serif" }}>Something failed to load. Please try again.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: 24, height: 48, padding: "0 28px", border: 0, background: "#5d090b", color: "#fdfaf7", fontSize: 16, cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
