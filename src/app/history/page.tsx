"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { TOOLS } from "@/lib/content";
import type { ReportRecord } from "@/lib/types";
import { DashboardShell } from "@/components/DashboardShell";
import { ReportTable } from "@/components/ReportTable";
import { useApp } from "@/components/MotionPrimitives";

export default function HistoryPage() {
  const { toast } = useApp();
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadReports() {
    setLoading(true);
    try {
      const res = await fetch("/api/reports", { cache: "no-store" });
      const data = await res.json();
      setReports(data.reports || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter((r) => {
      const toolName = TOOLS[r.toolIndex]?.name || "";
      return `${r.label} ${toolName} ${r.toolSlug}`.toLowerCase().includes(q);
    });
  }, [reports, query]);

  async function clearAll() {
    if (!confirm("Delete all saved reports from your workspace?")) return;
    const res = await fetch("/api/reports", { method: "DELETE" });
    if (res.ok) {
      setReports([]);
      toast("Report history cleared");
    }
  }

  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">DASHBOARD</div>
          <h1>Report history</h1>
          <p>Find, review and export previous AI writing analyses.</p>
        </div>
      </div>

      <div className="pagebody">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <DashboardShell>
            <div className="panel">
              <h2>All reports</h2>
              <p>Search across your saved AI Detector and AI Humanizer reports.</p>
              <input
                className="searchfield"
                placeholder="Search reports by text snippet or tool"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ marginBottom: 16 }}
              />

              {loading ? (
                <p>Loading report history…</p>
              ) : (
                <ReportTable reports={filtered} />
              )}

              {reports.length > 0 && (
                <button
                  type="button"
                  className="btn light"
                  style={{ marginTop: 18 }}
                  onClick={clearAll}
                >
                  Clear report history
                </button>
              )}
            </div>
          </DashboardShell>
        </motion.div>
      </div>
    </main>
  );
}
