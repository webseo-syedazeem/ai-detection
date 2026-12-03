"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { SAMPLE_TEXT, TOOLS } from "@/lib/content";
import type {
  DetectorResult,
  HumanizeTone,
  HumanizerResult,
  ReportRecord,
  ToolIndex,
} from "@/lib/types";
import { ToolIcon } from "./Icons";
import { AnimatedScoreRing, useApp } from "./MotionPrimitives";

function countWords(s: string): number {
  return s.trim() ? s.trim().split(/\s+/).length : 0;
}

export function WorkspaceTool({
  defaultTool = 0,
  lockTool = false,
}: {
  defaultTool?: ToolIndex;
  lockTool?: boolean;
}) {
  const { user, toast } = useApp();
  const [active, setActive] = useState<ToolIndex>(defaultTool);
  const [inputs, setInputs] = useState<[string, string]>(["", ""]);
  const [tone, setTone] = useState<HumanizeTone>("Natural");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<
    [
      { report: ReportRecord; result: DetectorResult } | null,
      { report: ReportRecord; result: HumanizerResult } | null,
    ]
  >([null, null]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const maxWords = user?.plan === "pro" ? 5000 : 1000;

  useEffect(() => {
    setActive(defaultTool);
  }, [defaultTool]);

  useEffect(() => {
    if (lockTool) return;
    const syncFromHash = () => {
      const h = window.location.hash.replace(/^#/, "");
      const idx = TOOLS.findIndex((t) => t.slug === h);
      if (idx >= 0) {
        setActive(idx as ToolIndex);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [lockTool]);

  const tool = TOOLS[active];
  const currentInput = inputs[active];

  function updateCurrentInput(val: string) {
    setInputs((prev) => {
      const next = [...prev] as [string, string];
      next[active] = val;
      return next;
    });
    if (error) setError(null);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    updateCurrentInput(text.slice(0, 35000));
    toast(`Loaded ${file.name}`);
    e.target.value = "";
  }

  async function runTool() {
    setError(null);

    const trimmed = currentInput.trim();
    const wc = countWords(trimmed);
    if (wc < 10 || wc > maxWords) {
      setError(
        `Please enter between 10 and ${maxWords.toLocaleString()} words.`
      );
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        active === 0 ? "/api/tools/detect" : "/api/tools/humanize";
      const payload =
        active === 0 ? { text: trimmed } : { text: trimmed, tone };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Analysis failed. Please check your input.");
        return;
      }

      setResults((prev) => {
        const next = [...prev] as typeof prev;
        next[active] = data;
        return next;
      });
      toast(`${tool.name} report ready`);
    } catch {
      setError("Network error while running live analysis. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function getOutputText(): string {
    const current = results[active];
    if (!current) return "";
    return current.report.outputText;
  }

  async function handleCopy() {
    const txt = getOutputText();
    if (!txt) {
      toast("Run an analysis first.");
      return;
    }
    try {
      await navigator.clipboard.writeText(txt);
      toast("Copied to clipboard");
    } catch {
      toast("Clipboard unavailable; select text manually.");
    }
  }

  function handleExport() {
    const txt = getOutputText();
    if (!txt) {
      toast("Run an analysis first.");
      return;
    }
    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `textrank-${tool.slug}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const detectorEntry = results[0];
  const humanizerEntry = results[1];

  return (
    <div className="workspace" id="workspace">
      <div className="tabs" role="tablist" aria-label="TextRank AI Tools">
        {TOOLS.map((t, i) => {
          const isSelected = i === active;
          return (
            <button
              key={t.slug}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`tab${isSelected ? " active" : ""}`}
              onClick={() => {
                setActive(i as ToolIndex);
                setError(null);
              }}
            >
              {isSelected && (
                <motion.span
                  layoutId={lockTool ? undefined : "activeToolTab"}
                  className="tab-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <ToolIcon index={i} />
              <span>{t.name}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tool.slug}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="toolhead">
            <div>
              <h2>{tool.title}</h2>
              <p>{tool.description}</p>
            </div>
            <span className="tag">{tool.badge}</span>
          </div>

          <div className="editors">
            <div className="pane">
              <div className="bar">
                <span>Your text</span>
                <span style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="mini"
                    onClick={() => updateCurrentInput(SAMPLE_TEXT)}
                  >
                    Try sample
                  </button>
                  <button
                    type="button"
                    className="mini"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Upload TXT
                  </button>
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,text/plain"
                  hidden
                  onChange={handleFileUpload}
                />
              </div>
              <textarea
                aria-label="Input text"
                placeholder="Paste or type your text here..."
                value={currentInput}
                onChange={(e) => updateCurrentInput(e.target.value)}
              />
              <div className="bar bottom">
                <span>
                  {countWords(currentInput)} / {maxWords.toLocaleString()} words
                </span>
                <button
                  type="button"
                  className="mini"
                  onClick={() => {
                    updateCurrentInput("");
                    setResults((prev) => {
                      const next = [...prev] as typeof prev;
                      next[active] = null;
                      return next;
                    });
                  }}
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="pane">
              <div className="bar">
                <span>
                  {active === 0 ? "Analysis report" : "Revised text"}
                </span>
                <span style={{ color: "#56657a", fontWeight: 500 }}>
                  {loading ? "Processing…" : "Live output"}
                </span>
              </div>

              <div className="result">
                {loading ? (
                  <div className="scan-beam">
                    <strong style={{ display: "block", marginBottom: 6 }}>
                      {active === 0
                        ? "Analyzing perplexity & sentence cadence…"
                        : `Rewriting in ${tone} voice…`}
                    </strong>
                    <small style={{ color: "var(--muted)" }}>
                      Evaluating burstiness, phrasing patterns, and structure
                    </small>
                  </div>
                ) : error ? (
                  <div className="notice error" style={{ width: "100%" }}>
                    {error}
                  </div>
                ) : active === 0 && detectorEntry ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{ width: "100%" }}
                  >
                    <AnimatedScoreRing
                      score={detectorEntry.result.aiScore}
                      label="AI probability"
                      accentColor={
                        detectorEntry.result.aiScore >= 65
                          ? "#c94a4a"
                          : detectorEntry.result.aiScore >= 38
                            ? "#d9822b"
                            : "#087e68"
                      }
                    />
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: 8,
                        flexWrap: "wrap",
                        marginTop: 12,
                      }}
                    >
                      <span className="pill">
                        Human {detectorEntry.result.humanScore}%
                      </span>
                      <span className="pill">
                        Burstiness {detectorEntry.result.burstiness}
                      </span>
                      <span className="pill">
                        Perplexity {detectorEntry.result.perplexity}
                      </span>
                    </div>
                    <p
                      style={{
                        fontSize: 13,
                        margin: "12px 0 8px",
                        textAlign: "left",
                      }}
                    >
                      {detectorEntry.result.summary}
                    </p>
                    <div
                      style={{
                        textAlign: "left",
                        maxHeight: 115,
                        overflowY: "auto",
                        background: "#f5f7fa",
                        padding: 10,
                        borderRadius: 8,
                        border: "1px solid var(--line)",
                        fontSize: 13,
                        lineHeight: 1.65,
                      }}
                    >
                      {detectorEntry.result.sentences.map((s, idx) => (
                        <span
                          key={idx}
                          title={`${s.label} (${s.aiScore}%): ${s.reasons.join(", ")}`}
                          style={{
                            backgroundColor:
                              s.label === "AI-likely"
                                ? "#f9d6d6"
                                : s.label === "Mixed"
                                  ? "#faeacc"
                                  : "#d5ebe5",
                            padding: "1px 3px",
                            borderRadius: 4,
                            marginRight: 4,
                          }}
                        >
                          {s.text}
                        </span>
                      ))}
                    </div>
                    <div style={{ marginTop: 12 }}>
                      <Link
                        className="btn"
                        href={`/report/${detectorEntry.report.id}`}
                        style={{ padding: "9px 16px", fontSize: 13 }}
                      >
                        View full report ↗
                      </Link>
                    </div>
                  </motion.div>
                ) : active === 1 && humanizerEntry ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{
                      textAlign: "left",
                      width: "100%",
                      lineHeight: 1.75,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                        marginBottom: 10,
                      }}
                    >
                      <span className="pill">
                        AI Score: {humanizerEntry.result.beforeAiScore}% →{" "}
                        {humanizerEntry.result.afterAiScore}%
                      </span>
                      <span className="pill">
                        Tone: {humanizerEntry.result.tone}
                      </span>
                    </div>
                    <div
                      style={{
                        whiteSpace: "pre-wrap",
                        background: "#f5f7fa",
                        padding: 14,
                        borderRadius: 8,
                        border: "1px solid var(--line)",
                        fontSize: 14,
                        maxHeight: 170,
                        overflowY: "auto",
                      }}
                    >
                      {humanizerEntry.result.humanizedText}
                    </div>
                    <div style={{ marginTop: 12, textAlign: "center" }}>
                      <Link
                        className="btn"
                        href={`/report/${humanizerEntry.report.id}`}
                        style={{ padding: "9px 16px", fontSize: 13 }}
                      >
                        View full report ↗
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <div className="empty">
                    <ToolIcon index={active} />
                    <br />
                    <b>Your results will appear here</b>
                    <br />
                    Enter text to run live analysis.
                  </div>
                )}
              </div>

              <div className="bar bottom">
                <span>Review before use</span>
                <span style={{ display: "flex", gap: 6 }}>
                  <button type="button" className="mini" onClick={handleCopy}>
                    Copy
                  </button>
                  <button
                    type="button"
                    className="mini"
                    onClick={handleExport}
                  >
                    Export
                  </button>
                </span>
              </div>
            </div>
          </div>

          <div className="toolfoot">
            {active === 1 ? (
              <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span>Writing tone</span>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value as HumanizeTone)}
                >
                  {(
                    ["Natural", "Professional", "Simple", "Academic"] as HumanizeTone[]
                  ).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <small>
                ⓘ Pattern scores combine burstiness, entropy, and phrasing
                analysis.
              </small>
            )}
            <motion.button
              type="button"
              className="btn"
              disabled={loading}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => runTool()}
            >
              {loading ? "Running…" : `${tool.cta} →`}
            </motion.button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
