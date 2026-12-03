import type { Metadata } from "next";
import { ToolPageView } from "@/components/ToolPageView";

export const metadata: Metadata = {
  title: "AI Humanizer — TextRank",
  description:
    "Refine tone, natural phrasing, and sentence cadence while keeping your meaning intact.",
};

export default function AiHumanizerPage() {
  return <ToolPageView toolIndex={1} />;
}
