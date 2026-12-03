import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TextRank — Intelligent Writing & SEO Workspace",
    short_name: "TextRank",
    description:
      "AI Content Detector, AI Humanizer, Domain Authority Checker, and Website Traffic Checker in one intelligent workspace.",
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
