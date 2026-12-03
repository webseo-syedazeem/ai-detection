import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#126b55",
          borderRadius: 40,
        }}
      >
        <svg width="120" height="120" viewBox="0 0 36 36">
          <path
            d="M9 12h18M18 12v15M24 22l4-4"
            stroke="#d9fa9b"
            strokeWidth="3.2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
