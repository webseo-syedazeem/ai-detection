"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { TOOLS } from "@/lib/content";
import type {
  DetectorResult,
  DomainAuthorityResult,
  HumanizerResult,
  ReportRecord,
  TrafficResult,
} from "@/lib/types";
import {
  AnimatedBarChart,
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
            <p>Run a tool to generate and view a live report.</p>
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

  const tool = TOOLS[report.toolIndex];
  const isDetector = report.toolIndex === 0;
  const isHumanizer = report.toolIndex === 1;
  const isDa = report.toolIndex === 2;
  const isTraffic = report.toolIndex === 3;

  const detector = isDetector ? (report.resultData as DetectorResult) : null;
  const humanizer = isHumanizer ? (report.resultData as HumanizerResult) : null;
  const da = isDa ? (report.resultData as DomainAuthorityResult) : null;
  const traffic = isTraffic ? (report.resultData as TrafficResult) : null;

  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">REPORT / {report.id}</div>
          <h1>{tool?.name} report</h1>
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

          {/* DETECTOR REPORT */}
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

          {/* HUMANIZER REPORT */}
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
                    <li key={c} style={{ color: "var(--muted)", marginBottom: 4 }}>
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

          {/* DA CHECKER REPORT */}
          {da && (
            <>
              <div className="panel">
                <span className="pill">{da.source}</span>
                <h2 style={{ marginTop: 14 }}>
                  Executive summary · {da.domain}
                </h2>
                <p>
                  Resolved {da.finalUrl} with HTTP {da.httpStatus} in{" "}
                  {da.responseTimeMs}ms.{" "}
                  {da.cdnProvider ? `Served via ${da.cdnProvider}.` : ""}
                </p>
              </div>

              <div className="pagegrid">
                <div className="panel">
                  <small>Domain authority</small>
                  <div className="bigmetric">
                    <AnimatedNumber value={da.domainAuthority} />
                  </div>
                  <p>0–100 comparative authority index</p>
                </div>
                <div className="panel">
                  <small>Page authority</small>
                  <div className="bigmetric">
                    <AnimatedNumber value={da.pageAuthority} />
                  </div>
                  <p>Landing URL signal strength</p>
                </div>
                <div className="panel">
                  <small>Trust score</small>
                  <div className="bigmetric">
                    <AnimatedNumber value={da.trustScore} suffix="/100" />
                  </div>
                  <p>
                    SSL {da.sslValid ? "Enabled" : "Missing"} ·{" "}
                    {da.hstsEnabled ? "HSTS Active" : "No HSTS"}
                  </p>
                </div>
                <div className="panel">
                  <small>Spam risk</small>
                  <div className="bigmetric">{da.spamScore}%</div>
                  <p>Infrastructure &amp; link balance</p>
                </div>
                <div className="panel">
                  <small>Domain age</small>
                  <div className="bigmetric">
                    {da.domainAgeYears !== null ? `${da.domainAgeYears} yrs` : "N/A"}
                  </div>
                  <p>{da.registrar || "Public RDAP lookup"}</p>
                </div>
                <div className="panel">
                  <small>Response latency</small>
                  <div className="bigmetric">{da.responseTimeMs} ms</div>
                  <p>HTTP {da.httpStatus}</p>
                </div>
              </div>

              <div className="panel">
                <h2>12-month authority trend</h2>
                <AnimatedBarChart
                  data={da.trend}
                  formatValue={(v) => `DA ${v}`}
                  height={180}
                />
              </div>

              <div className="panel">
                <h2>Live Technical SEO &amp; DNS Audit</h2>
                <div className="tablewrap">
                  <table className="reporttable">
                    <tbody>
                      <tr>
                        <th>Page Title</th>
                        <td>
                          {da.seoAudit.title} ({da.seoAudit.titleLength} chars)
                        </td>
                      </tr>
                      <tr>
                        <th>Meta Description</th>
                        <td>
                          {da.seoAudit.metaDescription} (
                          {da.seoAudit.descriptionLength} chars)
                        </td>
                      </tr>
                      <tr>
                        <th>Canonical / H1</th>
                        <td>
                          Canonical: {da.seoAudit.hasCanonical ? "Yes" : "No"} ·
                          H1 tags: {da.seoAudit.h1Count}
                        </td>
                      </tr>
                      <tr>
                        <th>Robots &amp; Sitemap</th>
                        <td>
                          robots.txt:{" "}
                          {da.seoAudit.hasRobotsTxt ? "Found" : "Missing"} ·
                          sitemap.xml:{" "}
                          {da.seoAudit.hasSitemap ? "Found" : "Missing"}
                        </td>
                      </tr>
                      <tr>
                        <th>Schema.org Types</th>
                        <td>
                          {da.seoAudit.schemaTypes.length > 0
                            ? da.seoAudit.schemaTypes.join(", ")
                            : "None detected"}
                        </td>
                      </tr>
                      <tr>
                        <th>Links</th>
                        <td>
                          {da.seoAudit.internalLinks} internal ·{" "}
                          {da.seoAudit.externalLinks} external
                        </td>
                      </tr>
                      <tr>
                        <th>Email &amp; DNS Security</th>
                        <td>
                          SPF: {da.dns.hasSpf ? "Valid" : "Missing"} · DMARC:{" "}
                          {da.dns.hasDmarc ? "Valid" : "Missing"} · NS:{" "}
                          {da.dns.nsRecords.join(", ") || "N/A"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* TRAFFIC CHECKER REPORT */}
          {traffic && (
            <>
              <div className="panel">
                <span className="pill">{traffic.source}</span>
                <h2 style={{ marginTop: 14 }}>
                  Search &amp; Traffic Overview · {traffic.domain}
                </h2>
                <p>
                  Visibility Score {traffic.visibilityScore}/100 ·{" "}
                  {traffic.sitemapUrlsCount.toLocaleString()} indexed sitemap URLs
                  detected · {traffic.responseTimeMs}ms response time.
                </p>
              </div>

              <div className="pagegrid">
                <div className="panel">
                  <small>Estimated monthly visits</small>
                  <div className="bigmetric">
                    <AnimatedNumber value={traffic.estimatedMonthlyVisits} compact />
                  </div>
                </div>
                <div className="panel">
                  <small>Organic search traffic</small>
                  <div className="bigmetric">
                    <AnimatedNumber value={traffic.organicTraffic} compact />
                  </div>
                </div>
                <div className="panel">
                  <small>Organic keywords</small>
                  <div className="bigmetric">
                    <AnimatedNumber value={traffic.organicKeywords} compact />
                  </div>
                </div>
                <div className="panel">
                  <small>Bounce rate</small>
                  <div className="bigmetric">{traffic.bounceRate}%</div>
                </div>
                <div className="panel">
                  <small>Avg. session duration</small>
                  <div className="bigmetric">{traffic.avgSessionDuration}</div>
                </div>
                <div className="panel">
                  <small>Pages per visit</small>
                  <div className="bigmetric">{traffic.pagesPerVisit}</div>
                </div>
              </div>

              <div className="panel">
                <h2>12-month estimated traffic trend</h2>
                <AnimatedBarChart
                  data={traffic.monthlyTrend.map((m) => ({
                    label: m.label,
                    value: m.visits,
                  }))}
                  formatValue={(v) => `${v.toLocaleString()} visits`}
                  height={180}
                />
              </div>

              <div className="pagegrid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div className="panel">
                  <h2>Traffic channels</h2>
                  <div className="tablewrap">
                    <table className="reporttable">
                      <tbody>
                        {traffic.channels.map((ch) => (
                          <tr key={ch.name}>
                            <td>{ch.name}</td>
                            <td>
                              <strong>{ch.share}%</strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="panel">
                  <h2>Top geographies</h2>
                  <div className="tablewrap">
                    <table className="reporttable">
                      <tbody>
                        {traffic.topCountries.map((c) => (
                          <tr key={c.country}>
                            <td>{c.country}</td>
                            <td>
                              <strong>{c.share}%</strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="panel">
                <h2>Detected site topics &amp; keywords</h2>
                <div className="tablewrap">
                  <table className="reporttable">
                    <thead>
                      <tr>
                        <th>Keyword</th>
                        <th>Intent</th>
                        <th>Est. Volume</th>
                        <th>Est. Position</th>
                      </tr>
                    </thead>
                    <tbody>
                      {traffic.topKeywords.map((kw) => (
                        <tr key={kw.keyword}>
                          <td>
                            <strong>{kw.keyword}</strong>
                          </td>
                          <td>
                            <span className="pill">{kw.intent}</span>
                          </td>
                          <td>{kw.estVolume.toLocaleString()}</td>
                          <td>#{kw.position}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </main>
  );
}
