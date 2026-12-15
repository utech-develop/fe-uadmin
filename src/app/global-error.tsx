"use client";

/**
 * Last-resort error page, used when the root layout itself fails. It cannot
 * rely on providers or translations, so the text is bilingual and inline.
 */
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="vi">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          display: "grid",
          placeItems: "center",
          minHeight: "100dvh",
          margin: 0,
        }}
      >
        <main style={{ textAlign: "center", padding: 24 }}>
          <p style={{ fontSize: 48, fontWeight: 700, margin: 0 }}>500</p>
          <h1 style={{ fontSize: 20 }}>Đã có lỗi xảy ra · Something went wrong</h1>
          <button type="button" onClick={() => retry()} style={{ marginTop: 16, padding: "8px 16px" }}>
            Thử lại · Try again
          </button>
        </main>
      </body>
    </html>
  );
}
