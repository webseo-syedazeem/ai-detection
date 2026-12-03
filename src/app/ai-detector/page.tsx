import type { Metadata } from "next";
import { ToolPageView } from "@/components/ToolPageView";

export const metadata: Metadata = {
  title: "AI Content Detector — TextRank",
  description:
    "Analyze perplexity, burstiness, and AI-like writing patterns with sentence-level breakdowns.",
};

export default function AiDetectorPage() {
  return <ToolPageView toolIndex={0} />;
}
