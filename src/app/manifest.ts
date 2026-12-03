import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TextRank — AI Content Detector & AI Humanizer",
    short_name: "TextRank",
    description:
      "AI Content Detector and AI to Human Text Converter in one intelligent workspace.",
    start_url: "/",
    display: "standalone",
    background_color: "#142133",
    theme_color: "#087e68",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
