"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { TOOLS } from "@/lib/content";
import type { ReportRecord } from "@/lib/types";
import { DashboardShell } from "@/components/DashboardShell";
import { ReportTable } from "@/components/ReportTable";
import { AnimatedNumber, useApp } from "@/components/MotionPrimitives";

export default function DashboardPage() {
  const { user } = useApp();
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/reports", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setReports(d.reports || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const writingCount = reports.filter((r) => r.toolIndex < 2).length;
  const seoCount = reports.filter((r) => r.toolIndex >= 2).length;

  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">DASHBOARD</div>
          <h1>Your workspace</h1>
          <p>
            {user
              ? `Welcome back, ${user.name}. Your saved analyses and tool workflows are ready.`
              : "Explore your active session reports or sign in to sync across devices."}
          </p>
        </div>
      </div>

      <div className="pagebody">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <DashboardShell>
            <div className="pagegrid" style={{ marginTop: 0 }}>
              <div className="panel">
                <small>Total reports</small>
                <div className="bigmetric">
                  <AnimatedNumber value={reports.length} />
                </div>
              </div>
              <div className="panel">
                <small>Writing reports</small>
                <div className="bigmetric">
                  <AnimatedNumber value={writingCount} />
                </div>
              </div>
              <div className="panel">
                <small>SEO reports</small>
                <div className="bigmetric">
                  <AnimatedNumber value={seoCount} />
                </div>
              </div>
            </div>

            <div className="panel">
              <h2>Quick actions</h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                  gap: 12,
                  marginTop: 16,
                }}
              >
                {TOOLS.map((t) => (
                  <Link key={t.slug} className="btn light" href={`/${t.slug}`}>
                    {t.name} →
                  </Link>
                ))}
              </div>
            </div>

            <div className="panel">
              <h2>Recent activity</h2>
              {loading ? (
                <p>Loading reports…</p>
              ) : (
                <ReportTable reports={reports.slice(0, 5)} />
              )}
              <div style={{ marginTop: 14 }}>
                <Link className="inline" href="/history">
                  All reports →
                </Link>
              </div>
            </div>
          </DashboardShell>
        </motion.div>
      </div>
    </main>
  );
}
