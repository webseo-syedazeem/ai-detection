"use client";

import React from "react";
import Link from "next/link";
import { Reveal } from "./MotionPrimitives";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <Reveal>
          <div className="footgrid">
            <div>
              <div className="logo">textrank.</div>
              <p>
                Thoughtfully designed tools for clearer writing and smarter
                digital growth.
              </p>
            </div>
            <div>
              <h4>AI Tools</h4>
              <Link href="/ai-detector">AI Detector</Link>
              <Link href="/ai-humanizer">AI Humanizer</Link>
            </div>
            <div>
              <h4>SEO Tools</h4>
              <Link href="/da-checker">DA Checker</Link>
              <Link href="/traffic-checker">Traffic Checker</Link>
            </div>
            <div>
              <h4>Company</h4>
              <Link href="/pricing">Pricing</Link>
              <Link href="/resources">Resources</Link>
              <Link href="/#faq">Help center</Link>
              <Link href="/contact">Contact</Link>
            </div>
          </div>
          <div className="copyright">
            <span>
              © {new Date().getFullYear()} TextRank · Intelligent Writing &amp;
              SEO Workspace
            </span>
            <span>
              <Link href="/privacy">Privacy</Link> &nbsp; · &nbsp;{" "}
              <Link href="/terms">Terms</Link>
            </span>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
