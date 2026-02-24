"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui", minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fafafa" }}>
        <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid #e5e5e5", display: "flex", justifyContent: "center" }}>
          <a href="/" style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.02em", color: "inherit", textDecoration: "none" }}>Archfolio</a>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", textAlign: "center" }}>
        <div style={{ maxWidth: "28rem" }}>
          <h1 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>Something went wrong</h1>
          <p style={{ fontSize: "0.875rem", color: "#666", marginBottom: "1.5rem" }}>
            {error?.message ? String(error.message) : "The application encountered an error. Try refreshing the page."}
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              padding: "0.625rem 1.5rem",
              borderRadius: "0.75rem",
              background: "#171717",
              color: "#fff",
              border: "none",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          <br />
          <a href="/" style={{ display: "inline-block", marginTop: "0.75rem", fontSize: "0.875rem", color: "#666" }}>
            Go home
          </a>
        </div>
        </div>
      </body>
    </html>
  );
}
