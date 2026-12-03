"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/MotionPrimitives";

export default function BillingPage() {
  const { user, setUser, toast } = useApp();
  const [updating, setUpdating] = useState(false);

  async function switchPlan(plan: "free" | "pro") {
    if (!user) return;
    setUpdating(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        toast(`Switched workspace plan to ${plan.toUpperCase()}`);
      }
    } finally {
      setUpdating(false);
    }
  }

  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">DASHBOARD</div>
          <h1>Plan &amp; billing</h1>
          <p>Manage your TextRank plan and processing limits.</p>
        </div>
      </div>

      <div className="pagebody">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <DashboardShell>
            <div className="panel">
              <h2>
                Current plan:{" "}
                <span className="pill" style={{ verticalAlign: "middle" }}>
                  {user?.plan === "pro" ? "Professional" : "Free"}
                </span>
              </h2>
              <p>
                {user?.plan === "pro"
                  ? "You have 5,000-word processing capacity per run and unlimited saved report history."
                  : "You currently have up to 1,000 words per run across AI Detector & AI Humanizer."}
              </p>

              {user ? (
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 18 }}>
                  {user.plan !== "pro" ? (
                    <button
                      type="button"
                      className="btn"
                      disabled={updating}
                      onClick={() => switchPlan("pro")}
                    >
                      {updating ? "Updating…" : "Activate Professional plan →"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn light"
                      disabled={updating}
                      onClick={() => switchPlan("free")}
                    >
                      {updating ? "Updating…" : "Switch to Free plan"}
                    </button>
                  )}
                  <Link className="btn light" href="/pricing">
                    Compare plans
                  </Link>
                </div>
              ) : (
                <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                  <Link className="btn" href="/signup?plan=pro">
                    Create account for Pro →
                  </Link>
                  <Link className="btn light" href="/pricing">
                    Explore plans
                  </Link>
                </div>
              )}
            </div>
          </DashboardShell>
        </motion.div>
      </div>
    </main>
  );
}
