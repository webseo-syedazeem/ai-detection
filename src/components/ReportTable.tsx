import React from "react";
import Link from "next/link";
import { TOOLS } from "@/lib/content";
import type { ReportRecord } from "@/lib/types";

export function ReportTable({
  reports,
  emptyText = "No reports yet. Run any tool to get started.",
}: {
  reports: ReportRecord[];
  emptyText?: string;
}) {
  return (
    <div className="tablewrap">
      <table className="reporttable">
        <thead>
          <tr>
            <th>Report</th>
            <th>Tool</th>
            <th>Date</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {reports.length > 0 ? (
            reports.map((r) => (
              <tr key={r.id}>
                <td style={{ maxWidth: 320 }}>{r.label}</td>
                <td>{TOOLS[r.toolIndex]?.name || r.toolSlug}</td>
                <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                <td>
                  <span className="pill">Live report</span>
                </td>
                <td>
                  <Link href={`/report/${r.id}`}>View →</Link>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} style={{ color: "var(--muted)" }}>
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
