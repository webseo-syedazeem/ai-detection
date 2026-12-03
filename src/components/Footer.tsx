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
                Thoughtfully designed AI writing tools for clearer, more
                natural content.
              </p>
            </div>
            <div>
              <h4>AI Tools</h4>
              <Link href="/ai-detector">AI Detector</Link>
              <Link href="/ai-humanizer">AI Humanizer</Link>
            </div>
            <div>
              <h4>Workspace</h4>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/history">Report history</Link>
              <Link href="/login">Log in</Link>
              <Link href="/signup">Create account</Link>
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
              © {new Date().getFullYear()} TextRank · Intelligent AI Writing
              Workspace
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
