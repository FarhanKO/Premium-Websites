"use client";

// Last-resort fallback if the root layout itself fails. It replaces the whole
// document, so it carries its own minimal styles.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <title>Something went wrong · Fieldnotes</title>
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#f2efe6", color: "#202b24", fontFamily: "Georgia, serif", textAlign: "center", padding: "24px" }}>
        <div>
          <p style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, letterSpacing: "0.2em", textTransform: "uppercase", color: "#5d685f" }}>Fieldnotes</p>
          <h1 style={{ fontSize: "clamp(2.4rem, 7vw, 4.5rem)", fontWeight: 400, margin: "16px 0" }}>We need a quiet moment.</h1>
          <p style={{ fontFamily: "system-ui, sans-serif" }}>Something failed to load. Please try again.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: 24, height: 48, padding: "0 28px", border: 0, background: "#293a30", color: "#fbfaf7", fontSize: 16, cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
