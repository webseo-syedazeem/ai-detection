import type { Metadata } from "next";
import { ToolPageView } from "@/components/ToolPageView";

export const metadata: Metadata = {
  title: "Domain Authority Checker — TextRank",
  description:
    "Inspect live Domain Authority, Page Authority, SSL/HSTS, DNS records, and technical SEO signals.",
};

export default function DaCheckerPage() {
  return <ToolPageView toolIndex={2} />;
}
