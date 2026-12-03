import React from "react";
import type { Metadata } from "next";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Privacy Policy — TextRank",
};

export default function PrivacyPage() {
  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">LEGAL</div>
          <h1>Privacy policy</h1>
          <p>How TextRank handles account, text, and domain report data.</p>
        </div>
      </div>

      <div className="pagebody">
        <Reveal>
          <div className="panel" style={{ maxWidth: 840, margin: "0 auto" }}>
            <h2>Data we process</h2>
            <p>
              TextRank processes text and public website domains submitted in our
              writing and SEO tools in order to generate analysis reports. Saved
              reports and account profiles are persisted securely in MongoDB for
              your workspace history.
            </p>
            <h2 style={{ marginTop: 22 }}>Cookies &amp; sessions</h2>
            <p>
              We use essential HTTP-only session cookies to keep you signed in
              securely and associate generated reports with your workspace.
            </p>
            <h2 style={{ marginTop: 22 }}>Your control</h2>
            <p>
              You can view, export, or delete your saved report history at any
              time from the History page in your dashboard.
            </p>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
