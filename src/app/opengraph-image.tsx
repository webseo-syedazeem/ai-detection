import { ImageResponse } from "next/og";

export const alt = "TextRank — Write better. Rank smarter.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #142133 0%, #203e49 55%, #152133 100%)",
          color: "#f3f6fa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 16,
              background: "#126b55",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="40" height="40" viewBox="0 0 36 36">
              <path
                d="M9 12h18M18 12v15M24 22l4-4"
                stroke="#d9fa9b"
                strokeWidth="3.2"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 40,
              fontWeight: 800,
              letterSpacing: -1.5,
            }}
          >
            <span>textrank</span>
            <span style={{ color: "#80dfbc" }}>.</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              fontWeight: 700,
              color: "#80dfbc",
              letterSpacing: 1.5,
              textTransform: "uppercase",
            }}
          >
            Intelligent Writing &amp; SEO Workspace
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 62,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: -2,
            }}
          >
            <span>Write with confidence.</span>
            <span style={{ color: "#80dfbc" }}>Grow with insight.</span>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#c4d0df" }}>
            AI Detector - AI Humanizer - DA Checker - Traffic Checker
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 28,
            fontSize: 20,
            color: "#dce5ef",
          }}
        >
          <span>Live AI &amp; NLP Analysis</span>
          <span>Real-Time DNS, SSL &amp; Rank Probes</span>
          <span>Saved Reports</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
