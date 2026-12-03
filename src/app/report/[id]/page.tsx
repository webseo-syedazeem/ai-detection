"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { TOOLS } from "@/lib/content";
import type {
  DetectorResult,
  HumanizerResult,
  ReportRecord,
} from "@/lib/types";
import {
  AnimatedNumber,
  AnimatedScoreRing,
} from "@/components/MotionPrimitives";

export default function ReportDetailPage() {
  const params = useParams<{ id: string }>();
  const [report, setReport] = useState<ReportRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/reports/${encodeURIComponent(params.id)}`, {
      cache: "no-store",
    })
      .then((res) => {
        if (!res.ok) {
          setNotFound(true);
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.report) setReport(data.report);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [params?.id]);

  function downloadFile(format: "txt" | "json") {
    if (!report) return;
    const toolName = TOOLS[report.toolIndex]?.name || report.toolSlug;
    const content =
      format === "json"
        ? JSON.stringify(report, null, 2)
        : `${toolName} Report (${report.id})\nTarget: ${report.label}\nDate: ${new Date(
            report.createdAt
          ).toLocaleString()}\n\n--- RESULTS ---\n${report.outputText}\n\n--- INPUT ---\n${
            report.input
          }`;

    const blob = new Blob([content], {
      type: format === "json" ? "application/json" : "text/plain",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `textrank-${report.id}.${format}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (loading) {
    return (
      <main className="pagewrap">
        <div className="pagehero">
          <div className="wrap">
            <div className="kicker">REPORT</div>
            <h1>Loading report…</h1>
          </div>
        </div>
      </main>
    );
  }

  if (notFound || !report) {
    return (
      <main className="pagewrap">
        <div className="pagehero">
          <div className="wrap">
            <div className="kicker">REPORT</div>
            <h1>Report not found</h1>
            <p>Run AI Detector or AI Humanizer to generate a live report.</p>
          </div>
        </div>
        <div className="pagebody">
          <div className="panel">
            <Link className="btn" href="/dashboard">
              Go to dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const tool = TOOLS[report.toolIndex] || TOOLS[0];
  const isDetector = report.toolIndex === 0;
  const isHumanizer = report.toolIndex === 1;

  const detector = isDetector ? (report.resultData as DetectorResult) : null;
  const humanizer = isHumanizer ? (report.resultData as HumanizerResult) : null;

  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">REPORT / {report.id}</div>
          <h1>{tool.name} report</h1>
          <p>
            {report.label} · {new Date(report.createdAt).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="pagebody">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div
            className="no-print"
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              marginBottom: 18,
            }}
          >
            <Link className="btn" href={`/${tool.slug}`}>
              Run new analysis
            </Link>
            <button
              type="button"
              className="btn light"
              onClick={() => downloadFile("txt")}
            >
              Export TXT ↓
            </button>
            <button
              type="button"
              className="btn light"
              onClick={() => downloadFile("json")}
            >
              Export JSON ↓
            </button>
            <button
              type="button"
              className="btn light"
              onClick={() => window.print()}
            >
              Print / Save PDF
            </button>
            <Link className="btn light" href="/history">
              Back to history
            </Link>
          </div>

          {detector && (
            <>
              <div className="panel">
                <span className="pill">Engine: {detector.engine}</span>
                <h2 style={{ marginTop: 14 }}>Executive summary</h2>
                <p>{detector.summary}</p>
              </div>

              <div className="pagegrid">
                <div className="panel" style={{ textAlign: "center" }}>
                  <AnimatedScoreRing
                    score={detector.aiScore}
                    label="AI probability"
                    accentColor={
                      detector.aiScore >= 65
                        ? "#c94a4a"
                        : detector.aiScore >= 38
                          ? "#d9822b"
                          : "#087e68"
                    }
                  />
                </div>
                <div className="panel">
                  <small>Word &amp; reading profile</small>
                  <div className="bigmetric">
                    <AnimatedNumber value={detector.wordCount} /> words
                  </div>
                  <p>
                    {detector.charCount.toLocaleString()} chars · ~
                    {detector.readingTimeSec}s read · Grade{" "}
                    {detector.readabilityGrade}
                  </p>
                </div>
                <div className="panel">
                  <small>Linguistic variation</small>
                  <div className="bigmetric">
                    {detector.burstiness} / 100
                  </div>
                  <p>
                    Burstiness score · Perplexity index{" "}
                    {detector.perplexity}/100
                  </p>
                </div>
              </div>

              <div className="panel">
                <h2>Sentence-by-sentence breakdown</h2>
                <p>
                  Highlighted passages show pattern strength per sentence.
                </p>
                <div className="tablewrap">
                  <table className="reporttable">
                    <thead>
                      <tr>
                        <th>Sentence</th>
                        <th>Signal</th>
                        <th>AI Score</th>
                        <th>Primary Reasons</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detector.sentences.map((s, idx) => (
                        <tr key={idx}>
                          <td style={{ maxWidth: 460 }}>{s.text}</td>
                          <td>
                            <span
                              className={`pill ${
                                s.label === "AI-likely"
                                  ? "danger"
                                  : s.label === "Mixed"
                                    ? "warn"
                                    : ""
                              }`}
                            >
                              {s.label}
                            </span>
                          </td>
                          <td>
                            <strong>{s.aiScore}%</strong>
                          </td>
                          <td style={{ color: "var(--muted)", fontSize: 13 }}>
                            {s.reasons.join("; ")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {humanizer && (
            <>
              <div className="panel">
                <span className="pill">Tone: {humanizer.tone}</span>
                <h2 style={{ marginTop: 14 }}>Humanization summary</h2>
                <p>
                  AI likelihood reduced from{" "}
                  <strong>{humanizer.beforeAiScore}%</strong> to{" "}
                  <strong>{humanizer.afterAiScore}%</strong> across{" "}
                  {humanizer.wordCountAfter} words.
                </p>
                <ul>
                  {humanizer.changesMade.map((c) => (
                    <li
                      key={c}
                      style={{ color: "var(--muted)", marginBottom: 4 }}
                    >
                      {c}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pagegrid">
                <div className="panel">
                  <small>Before AI Score</small>
                  <div className="bigmetric">{humanizer.beforeAiScore}%</div>
                </div>
                <div className="panel">
                  <small>After AI Score</small>
                  <div className="bigmetric" style={{ color: "var(--green)" }}>
                    {humanizer.afterAiScore}%
                  </div>
                </div>
                <div className="panel">
                  <small>Words</small>
                  <div className="bigmetric">
                    {humanizer.wordCountBefore} → {humanizer.wordCountAfter}
                  </div>
                </div>
              </div>

              <div className="panel">
                <h2>Humanized output</h2>
                <div className="reportcopy">{humanizer.humanizedText}</div>
                <h3 style={{ marginTop: 20 }}>Original input</h3>
                <div className="reportcopy">{humanizer.originalText}</div>
              </div>
            </>
          )}

          {!detector && !humanizer && (
            <div className="panel">
              <h2>Saved output</h2>
              <div className="reportcopy">{report.outputText}</div>
            </div>
          )}
        </motion.div>
      </div>
    </main>
  );
}
