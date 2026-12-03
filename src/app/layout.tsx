import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/MotionPrimitives";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "TextRank — Write better. Rank smarter.",
  description:
    "Refine your content, understand writing patterns and explore website performance — AI Detector, AI Humanizer, DA Checker & Traffic Checker in one intelligent workspace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppProviders>
          <Navbar />
          {children}
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
