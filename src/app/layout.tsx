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
    default: "TextRank — AI Content Detector & AI Humanizer",
    template: "%s | TextRank",
  },
  description:
    "Analyze AI writing patterns and humanize your content naturally — AI Content Detector and AI to Human Converter in one intelligent workspace.",
  keywords: [
    "AI content detector",
    "AI detector",
    "AI humanizer",
    "AI to human text converter",
    "TextRank",
  ],
  openGraph: {
    type: "website",
    title: "TextRank — AI Content Detector & AI Humanizer",
    description:
      "AI Content Detector and AI to Human Text Converter in one intelligent workspace.",
    siteName: "TextRank",
  },
  twitter: {
    card: "summary_large_image",
    title: "TextRank — AI Content Detector & AI Humanizer",
    description:
      "AI Content Detector and AI to Human Text Converter in one intelligent workspace.",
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
      "AI writing workspace featuring live AI Content Detector and AI Humanizer tools.",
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
