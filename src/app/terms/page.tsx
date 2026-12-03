import React from "react";
import type { Metadata } from "next";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Terms of Use — TextRank",
};

export default function TermsPage() {
  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">LEGAL</div>
          <h1>Terms of use</h1>
          <p>Guidelines for using the TextRank platform and tools.</p>
        </div>
      </div>

      <div className="pagebody">
        <Reveal>
          <div className="panel" style={{ maxWidth: 840, margin: "0 auto" }}>
            <h2>Using TextRank responsibly</h2>
            <p>
              TextRank provides probabilistic AI pattern detection, text
              refinement, and live public domain/SEO telemetry. Users should
              review automated outputs alongside context and factual verification
              before publishing.
            </p>
            <h2 style={{ marginTop: 22 }}>Public domain queries</h2>
            <p>
              Domain authority and traffic checks inspect publicly reachable DNS,
              RDAP, HTTP, and sitemap signals. Automated scraping or abuse of the
              service is prohibited.
            </p>
            <h2 style={{ marginTop: 22 }}>Accounts</h2>
            <p>
              You are responsible for maintaining the confidentiality of your
              account password and workspace credentials.
            </p>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
