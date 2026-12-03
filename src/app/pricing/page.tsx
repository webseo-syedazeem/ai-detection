"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { StaggerGrid, StaggerItem, useApp } from "@/components/MotionPrimitives";

export default function PricingPage() {
  const { user, toast } = useApp();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, planInterest: "pro-updates" }),
      });
      const data = await res.json();
      if (res.ok) {
        setEmail("");
        toast("Subscribed to TextRank product updates");
      } else {
        toast(data.error || "Please enter a valid email");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">FLEXIBLE ACCESS</div>
          <h1>Plans for every workflow</h1>
          <p>Start with the essentials and grow at your pace.</p>
        </div>
      </div>

      <div className="pagebody">
        <StaggerGrid className="pricing">
          <StaggerItem>
            <div className="price" style={{ height: "100%" }}>
              <h3>Free</h3>
              <strong>$0</strong>
              <p>For everyday exploration.</p>
              <ul>
                <li>Full AI Detector &amp; AI Humanizer</li>
                <li>Up to 1,000 words per analysis</li>
                <li>Full report layouts &amp; exports</li>
              </ul>
              <Link className="btn light" href={user ? "/dashboard" : "/signup"}>
                {user ? "Open dashboard" : "Start exploring"}
              </Link>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="price pro" style={{ height: "100%" }}>
              <span className="tag">PROFESSIONAL</span>
              <h3>Professional</h3>
              <strong>
                $29
                <span style={{ fontSize: 16, fontWeight: 500, letterSpacing: 0 }}>
                  /mo
                </span>
              </strong>
              <p>For high-volume writing &amp; editorial workflows.</p>
              <ul>
                <li>5,000-word processing limit per run</li>
                <li>Unlimited saved MongoDB report history</li>
                <li>TXT, JSON &amp; Print/PDF report exports</li>
              </ul>
              <Link
                className="btn"
                href={user ? "/billing" : "/signup?plan=pro"}
              >
                {user?.plan === "pro" ? "Manage Pro plan" : "Upgrade to Pro"}
              </Link>
            </div>
          </StaggerItem>
        </StaggerGrid>

        <motion.div
          className="panel"
          style={{ maxWidth: 800, margin: "24px auto 0" }}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2>Team &amp; API updates</h2>
          <p>
            Interested in higher-volume API access or multi-seat team billing?
            Leave your email and our team will reach out.
          </p>
          <form
            onSubmit={subscribe}
            style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}
          >
            <input
              type="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ flex: 1, minWidth: 220 }}
            />
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? "Saving…" : "Stay informed"}
            </button>
          </form>
        </motion.div>
      </div>
    </main>
  );
}
