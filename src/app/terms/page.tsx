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
              TextRank provides probabilistic AI pattern detection and
              tone-aware text refinement. Users should review automated outputs
              alongside context and factual verification before publishing.
            </p>
            <h2 style={{ marginTop: 22 }}>Acceptable use</h2>
            <p>
              You retain ownership of the text you analyze or refine. Automated
              scraping or abusive load against service endpoints is prohibited.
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
