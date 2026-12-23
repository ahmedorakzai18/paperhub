"use client";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const reference = error.digest ?? "ROOT-ERR";

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, sans-serif",
          background: "#f6f6f7",
          color: "#141416",
          padding: "2rem 1rem",
        }}
      >
        <main style={{ maxWidth: "40rem", margin: "0 auto" }}>
          <title>Something went wrong | Purana Parcha</title>
          <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#8a4f00", textTransform: "uppercase" }}>
            Unexpected error
          </p>
          <h1 style={{ fontSize: "1.75rem", margin: "0.5rem 0" }}>
            Purana Parcha ran into a problem
          </h1>
          <p style={{ fontSize: "0.95rem", lineHeight: 1.5, color: "#3f3f46" }}>
            Your saved listings stay in this browser&apos;s local storage and are
            unaffected. Try reloading this page.
          </p>
          <p style={{ fontSize: "0.8rem", color: "#5b5b63" }}>
            Reference: <code>{reference}</code>
          </p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1.25rem" }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{
                minHeight: "44px",
                padding: "0 1.25rem",
                background: "#ffa31a",
                color: "#141416",
                border: "none",
                borderRadius: "3px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                minHeight: "44px",
                padding: "0 1.25rem",
                display: "inline-flex",
                alignItems: "center",
                border: "1px solid #b4b4bc",
                background: "#ffffff",
                color: "#141416",
                borderRadius: "3px",
                textDecoration: "none",
                fontWeight: 500,
              }}
            >
              Back to Home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
