import React from "react";

export function BrandMark() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" rx="10" fill="#126b55" />
      <path
        d="M9 12h18M18 12v15M24 22l4-4"
        stroke="#d9fa9b"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ToolIcon({ index }: { index: number }) {
  return (
    <span className="ico" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        {index === 0 && (
          <>
            <circle cx="12" cy="12" r="8" />
            <path d="m18 18 4 4M8 12h8M12 8v8" />
          </>
        )}
        {index === 1 && (
          <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z" />
        )}
        {index === 2 && (
          <path d="M3 18h18M5 15l5-5 4 3 6-8M15 5h5v5" />
        )}
        {index === 3 && (
          <path d="M3 3v18h18M7 17v-5M12 17V7M17 17V4" />
        )}
      </svg>
    </span>
  );
}
