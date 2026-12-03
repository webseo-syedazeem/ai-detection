"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ARTICLES, FAQS, ROLES, TOOLS } from "@/lib/content";
import { ToolIcon } from "./Icons";
import {
  AnimatedBarChart,
  AnimatedNumber,
  Reveal,
  StaggerGrid,
  StaggerItem,
  useApp,
} from "./MotionPrimitives";
import { WorkspaceTool } from "./WorkspaceTool";

const SAMPLE_SEO_TREND = [
  { label: "Jan", value: 30 },
  { label: "Feb", value: 45 },
  { label: "Mar", value: 39 },
  { label: "Apr", value: 64 },
  { label: "May", value: 58 },
  { label: "Jun", value: 83 },
  { label: "Jul", value: 76 },
  { label: "Aug", value: 95 },
];

export function HomeSections() {
  const { user } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main id="home">
      {/* Hero + Embedded Live Workspace */}
      <section className="hero">
        <motion.div
          className="hero-orb"
          style={{
            width: 340,
            height: 340,
            background: "#087e68",
            top: -80,
            right: "8%",
          }}
          animate={{ y: [0, 18, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="hero-orb"
          style={{
            width: 280,
            height: 280,
            background: "#3a6b7c",
            bottom: 80,
            left: "5%",
          }}
          animate={{ y: [0, -16, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="wrap">
          <motion.div
            className="kicker"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <span className="dot" /> The intelligent writing &amp; SEO toolkit
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            Write with confidence.
            <br />
            <em>Grow with insight.</em>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
          >
            Refine your content, understand writing patterns and explore website
            performance — all from one intuitive workspace.
          </motion.p>

          <motion.div
            className="benefits"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.24 }}
          >
            <span>Free to start</span>
            <span>Instant live analysis</span>
            <span>Four powerful workflows</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <WorkspaceTool defaultTool={0} />
          </motion.div>
        </div>
      </section>

      {/* Toolkit Cards */}
      <section className="section" id="tools">
        <div className="wrap">
          <Reveal className="heading">
            <span className="kicker">Meet your toolkit</span>
            <h2>
              Everything you need.
              <br />
              Nothing you don&apos;t.
            </h2>
            <p>
              Four focused tools for content creators, marketers, and growing
              businesses.
            </p>
          </Reveal>

          <StaggerGrid className="grid">
            {TOOLS.map((t, i) => (
              <StaggerItem key={t.slug}>
                <article className="card" style={{ height: "100%" }}>
                  <ToolIcon index={i} />
                  <h3>{t.name}</h3>
                  <p>{t.description}</p>
                  <Link href={`/${t.slug}`}>Open tool →</Link>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 01 / Better writing */}
      <section className="section alt">
        <div className="wrap split">
          <Reveal>
            <span className="kicker">01 / Better writing</span>
            <h2>Make every word sound like you.</h2>
            <p>
              Move from a rough draft to clear, natural writing. Compare your
              original with the edited version and stay in control of your
              voice.
            </p>
            <ul>
              <li>Choose a tone that matches your audience</li>
              <li>Review changes before using the output</li>
              <li>Keep your meaning and citations intact</li>
            </ul>
            <Link className="btn" href="/ai-humanizer">
              Try AI Humanizer →
            </Link>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="preview">
              <motion.div
                className="sheet"
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
              >
                <small>BEFORE · ORIGINAL DRAFT</small>
                <p>
                  It is important to note that effective communication can
                  facilitate collaboration and enhance productivity.
                </p>
              </motion.div>
              <motion.div
                className="sheet"
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
              >
                <small>AFTER · REVISED DRAFT</small>
                <p>
                  Clear communication helps teams work together and get more
                  done.
                </p>
              </motion.div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 02 / Smarter SEO */}
      <section className="section">
        <div className="wrap split">
          <Reveal>
            <div className="preview">
              <div className="sheet">
                <small>WEBSITE OVERVIEW · LIVE TELEMETRY</small>
                <div className="metricgrid" style={{ marginTop: 16 }}>
                  <div className="metric">
                    <small>Authority</small>
                    <strong>
                      <AnimatedNumber value={74} />
                    </strong>
                  </div>
                  <div className="metric">
                    <small>Visits</small>
                    <strong>
                      <AnimatedNumber value={148200} compact />
                    </strong>
                  </div>
                  <div className="metric">
                    <small>Keywords</small>
                    <strong>
                      <AnimatedNumber value={6400} compact />
                    </strong>
                  </div>
                </div>
                <AnimatedBarChart
                  data={SAMPLE_SEO_TREND}
                  formatValue={(v) => `Index ${v}`}
                  height={140}
                />
                <small style={{ display: "block", marginTop: 10 }}>
                  Live domain &amp; visibility reporting built in
                </small>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <span className="kicker">02 / Smarter SEO</span>
            <h2>See the bigger picture behind every domain.</h2>
            <p>
              Explore the metrics that matter to your SEO strategy, from
              authority to estimated search visibility.
            </p>
            <ul>
              <li>Domain and page authority reports</li>
              <li>Traffic and keyword overview</li>
              <li>Clear, accessible data visualizations</li>
            </ul>
            <Link className="btn" href="/traffic-checker">
              Explore Traffic Checker →
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 3 Steps */}
      <section className="section alt">
        <div className="wrap">
          <Reveal className="heading">
            <span className="kicker">Simple by design</span>
            <h2>From question to clarity.</h2>
          </Reveal>

          <StaggerGrid className="steps">
            <StaggerItem>
              <div className="step">
                <b>STEP 01</b>
                <h3>Choose your tool.</h3>
                <p>Pick a writing or SEO workflow from the toolkit.</p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="step">
                <b>STEP 02</b>
                <h3>Add your input.</h3>
                <p>Paste text, upload a text file or enter a domain.</p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="step">
                <b>STEP 03</b>
                <h3>Review your results.</h3>
                <p>Explore the report, refine your draft or export your output.</p>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* Dark Role Section */}
      <section className="section dark">
        <div className="wrap">
          <Reveal className="heading">
            <span className="kicker">Built around your work</span>
            <h2>For people who care about quality.</h2>
            <p>
              Whether you&apos;re creating content or growing a brand, start
              with a clearer understanding.
            </p>
          </Reveal>

          <StaggerGrid className="grid">
            {ROLES.map((r, i) => (
              <StaggerItem key={r.title}>
                <article className="card" style={{ height: "100%" }}>
                  <ToolIcon index={i} />
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Pricing */}
      <section className="section" id="pricing">
        <div className="wrap">
          <Reveal className="heading">
            <span className="kicker">Flexible access</span>
            <h2>Start small. Grow at your pace.</h2>
            <p>
              Transparent plans for individual writers, marketers, and growing
              content teams.
            </p>
          </Reveal>

          <StaggerGrid className="pricing">
            <StaggerItem>
              <div className="price" style={{ height: "100%" }}>
                <h3>Free</h3>
                <strong>$0</strong>
                <p>For everyday exploration.</p>
                <ul>
                  <li>All four live tool workspaces</li>
                  <li>Up to 1,000 words per run</li>
                  <li>Full report exports &amp; history</li>
                </ul>
                <Link
                  className="btn light"
                  href={user ? "/dashboard" : "/signup"}
                >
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
                <p>For serious content and SEO workflows.</p>
                <ul>
                  <li>5,000-word processing limit</li>
                  <li>Unlimited saved MongoDB history</li>
                  <li>Full PDF, TXT &amp; JSON exports</li>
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
        </div>
      </section>

      {/* Knowledge Hub */}
      <section className="section alt" id="resources">
        <div className="wrap">
          <Reveal className="heading">
            <span className="kicker">The knowledge hub</span>
            <h2>Learn something useful today.</h2>
            <p>Practical guides to help you make informed decisions.</p>
          </Reveal>

          <StaggerGrid
            className="grid"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}
          >
            {ARTICLES.map((a, i) => (
              <StaggerItem key={a.slug}>
                <article className="card" style={{ height: "100%" }}>
                  <div
                    className="preview"
                    style={{ padding: 25, marginBottom: 18 }}
                  >
                    <ToolIcon index={i} />
                  </div>
                  <span className="kicker">{a.category}</span>
                  <h3>{a.title}</h3>
                  <Link href={`/article/${a.slug}`}>Read guide →</Link>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" id="faq">
        <div className="wrap">
          <Reveal className="heading">
            <span className="kicker">Questions, answered</span>
            <h2>Good to know.</h2>
          </Reveal>

          <div className="faq">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span>{item.q}</span>
                    <motion.span
                      className="faq-symbol"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      +
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        style={{ overflow: "hidden" }}
                      >
                        <p style={{ margin: "0 0 20px" }}>{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <div className="cta">
              <span className="kicker">Your next great idea starts here</span>
              <h2>Make better work your everyday.</h2>
              <p>Discover your new writing and SEO workspace.</p>
              <Link className="btn" href="/#workspace">
                Explore free tools ↗
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
