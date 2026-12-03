import type { Metadata } from "next";
import { ToolPageView } from "@/components/ToolPageView";

export const metadata: Metadata = {
  title: "Website Traffic Checker — TextRank",
  description:
    "Explore live monthly visit estimates, organic keywords, traffic channels, and site visibility trends.",
};

export default function TrafficCheckerPage() {
  return <ToolPageView toolIndex={3} />;
}
