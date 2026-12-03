import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/MotionPrimitives";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://ai-detection.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "TextRank — Write better. Rank smarter.",
    template: "%s | TextRank",
  },
  description:
    "Refine your content, understand writing patterns and explore website performance — AI Detector, AI Humanizer, DA Checker & Traffic Checker in one intelligent workspace.",
  keywords: [
    "AI content detector",
    "AI humanizer",
    "domain authority checker",
    "website traffic checker",
    "SEO toolkit",
    "TextRank",
  ],
  openGraph: {
    type: "website",
    title: "TextRank — Write better. Rank smarter.",
    description:
      "AI Detector, AI Humanizer, Domain Authority Checker & Website Traffic Checker in one intelligent workspace.",
    siteName: "TextRank",
  },
  twitter: {
    card: "summary_large_image",
    title: "TextRank — Write better. Rank smarter.",
    description:
      "AI Detector, AI Humanizer, Domain Authority Checker & Website Traffic Checker in one intelligent workspace.",
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "TextRank",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "All-in-one writing and SEO workspace featuring AI Detector, AI Humanizer, Domain Authority Checker, and Website Traffic Checker.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AppProviders>
          <Navbar />
          {children}
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
