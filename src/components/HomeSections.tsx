"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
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
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const orbParallaxY1 = useTransform(heroScroll, [0, 1], [0, 90]);
  const orbParallaxY2 = useTransform(heroScroll, [0, 1], [0, -70]);
  const workspaceScale = useTransform(heroScroll, [0, 0.7], [1, 0.985]);

  return (
    <main id="home">
      {/* Hero + Embedded Live Workspace */}
      <section className="hero" ref={heroRef}>
        <motion.div
          className="hero-orb"
          style={{
            width: 360,
            height: 360,
            background: "#087e68",
            top: -80,
            right: "8%",
            y: orbParallaxY1,
          }}
          animate={{ scale: [1, 1.07, 1], opacity: [0.32, 0.45, 0.32] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="hero-orb"
          style={{
            width: 300,
            height: 300,
            background: "#3a6b7c",
            bottom: 80,
            left: "5%",
            y: orbParallaxY2,
          }}
          animate={{ scale: [1, 1.1, 1], opacity: [0.28, 0.42, 0.28] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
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
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            Write with confidence.
            <br />
            <motion.em
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22 }}
              style={{ display: "inline-block" }}
            >
              Grow with insight.
            </motion.em>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
          >
            Refine your content, understand writing patterns and explore website
            performance — all from one intuitive workspace.
          </motion.p>

          <div className="benefits">
            {[
              "Free to start",
              "Instant live analysis",
              "Four powerful workflows",
            ].map((b, idx) => (
              <motion.span
                key={b}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.28 + idx * 0.08 }}
              >
                {b}
              </motion.span>
            ))}
          </div>

          <motion.div
            style={{ scale: workspaceScale }}
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.34,
              ease: [0.22, 1, 0.36, 1],
            }}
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
                <motion.article
                  className="card"
                  style={{ height: "100%" }}
                  whileHover={{ y: -8, scale: 1.015 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                >
                  <motion.div
                    style={{ display: "inline-block" }}
                    whileHover={{ rotate: -6, scale: 1.08 }}
                  >
                    <ToolIcon index={i} />
                  </motion.div>
                  <h3>{t.name}</h3>
                  <p>{t.description}</p>
                  <Link href={`/${t.slug}`}>Open tool →</Link>
                </motion.article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 01 / Better writing */}
      <section className="section alt">
        <div className="wrap split">
          <Reveal x={-26} y={10}>
            <span className="kicker">01 / Better writing</span>
            <h2>Make every word sound like you.</h2>
            <p>
              Move from a rough draft to clear, natural writing. Compare your
              original with the edited version and stay in control of your
              voice.
            </p>
            <ul>
              {[
                "Choose a tone that matches your audience",
                "Review changes before using the output",
                "Keep your meaning and citations intact",
              ].map((item, idx) => (
                <motion.li
                  key={item}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.1 + idx * 0.08 }}
                >
                  {item}
                </motion.li>
              ))}
            </ul>
            <motion.div
              style={{ display: "inline-block" }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Link className="btn" href="/ai-humanizer">
                Try AI Humanizer →
              </Link>
            </motion.div>
          </Reveal>

          <Reveal x={26} y={10} delay={0.1}>
            <div className="preview">
              <motion.div
                className="sheet"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: 0.12 }}
                whileHover={{ y: -4, scale: 1.01 }}
              >
                <small>BEFORE · ORIGINAL DRAFT</small>
                <p>
                  It is important to note that effective communication can
                  facilitate collaboration and enhance productivity.
                </p>
              </motion.div>
              <motion.div
                className="sheet"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: 0.25 }}
                whileHover={{ y: -4, scale: 1.01 }}
                style={{ border: "1px solid #80dfbc" }}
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
          <Reveal x={-26} y={10}>
            <div className="preview">
              <motion.div
                className="sheet"
                whileHover={{ y: -3 }}
                transition={{ duration: 0.25 }}
              >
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
              </motion.div>
            </div>
          </Reveal>

          <Reveal x={26} y={10} delay={0.1}>
            <span className="kicker">02 / Smarter SEO</span>
            <h2>See the bigger picture behind every domain.</h2>
            <p>
              Explore the metrics that matter to your SEO strategy, from
              authority to estimated search visibility.
            </p>
            <ul>
              {[
                "Domain and page authority reports",
                "Traffic and keyword overview",
                "Clear, accessible data visualizations",
              ].map((item, idx) => (
                <motion.li
                  key={item}
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.1 + idx * 0.08 }}
                >
                  {item}
                </motion.li>
              ))}
            </ul>
            <motion.div
              style={{ display: "inline-block" }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Link className="btn" href="/traffic-checker">
                Explore Traffic Checker →
              </Link>
            </motion.div>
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
            {[
              {
                step: "STEP 01",
                title: "Choose your tool.",
                desc: "Pick a writing or SEO workflow from the toolkit.",
              },
              {
                step: "STEP 02",
                title: "Add your input.",
                desc: "Paste text, upload a text file or enter a domain.",
              },
              {
                step: "STEP 03",
                title: "Review your results.",
                desc: "Explore the report, refine your draft or export your output.",
              },
            ].map((s) => (
              <StaggerItem key={s.step}>
                <motion.div
                  className="step"
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                >
                  <b>{s.step}</b>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Dark Role Section */}
      <section className="section dark" style={{ position: "relative", overflow: "hidden" }}>
        <motion.div
          style={{
            position: "absolute",
            width: 420,
            height: 420,
            borderRadius: "50%",
            background: "radial-gradient(circle, #087e6830, transparent 70%)",
            top: -120,
            left: "50%",
            x: "-50%",
            pointerEvents: "none",
          }}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="wrap" style={{ position: "relative" }}>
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
                <motion.article
                  className="card"
                  style={{ height: "100%" }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 280, damping: 22 }}
                >
                  <motion.div
                    style={{ display: "inline-block" }}
                    whileHover={{ rotate: 6, scale: 1.08 }}
                  >
                    <ToolIcon index={i} />
                  </motion.div>
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                </motion.article>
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
              <motion.div
                className="price"
                style={{ height: "100%" }}
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
              >
                <h3>Free</h3>
                <strong>$0</strong>
                <p>For everyday exploration.</p>
                <ul>
                  <li>All four live tool workspaces</li>
                  <li>Up to 1,000 words per run</li>
                  <li>Full report exports &amp; history</li>
                </ul>
                <motion.div whileTap={{ scale: 0.97 }}>
                  <Link
                    className="btn light"
                    href={user ? "/dashboard" : "/signup"}
                  >
                    {user ? "Open dashboard" : "Start exploring"}
                  </Link>
                </motion.div>
              </motion.div>
            </StaggerItem>

            <StaggerItem>
              <motion.div
                className="price pro"
                style={{ height: "100%" }}
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
              >
                <span className="tag">PROFESSIONAL</span>
                <h3>Professional</h3>
                <strong>
                  $29
                  <span
                    style={{ fontSize: 16, fontWeight: 500, letterSpacing: 0 }}
                  >
                    /mo
                  </span>
                </strong>
                <p>For serious content and SEO workflows.</p>
                <ul>
                  <li>5,000-word processing limit</li>
                  <li>Unlimited saved MongoDB history</li>
                  <li>Full PDF, TXT &amp; JSON exports</li>
                </ul>
                <motion.div whileTap={{ scale: 0.97 }}>
                  <Link
                    className="btn"
                    href={user ? "/billing" : "/signup?plan=pro"}
                  >
                    {user?.plan === "pro" ? "Manage Pro plan" : "Upgrade to Pro"}
                  </Link>
                </motion.div>
              </motion.div>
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
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            }}
          >
            {ARTICLES.map((a, i) => (
              <StaggerItem key={a.slug}>
                <motion.article
                  className="card"
                  style={{ height: "100%" }}
                  whileHover={{ y: -7 }}
                  transition={{ type: "spring", stiffness: 280, damping: 22 }}
                >
                  <motion.div
                    className="preview"
                    style={{ padding: 25, marginBottom: 18 }}
                    whileHover={{ scale: 1.03 }}
                  >
                    <ToolIcon index={i} />
                  </motion.div>
                  <span className="kicker">{a.category}</span>
                  <h3>{a.title}</h3>
                  <Link href={`/article/${a.slug}`}>Read guide →</Link>
                </motion.article>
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
                <motion.div
                  key={item.q}
                  className="faq-item"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                >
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
                        transition={{
                          duration: 0.28,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{ overflow: "hidden" }}
                      >
                        <p style={{ margin: "0 0 20px" }}>{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <motion.div
              className="cta"
              whileHover={{ y: -3 }}
              transition={{ duration: 0.25 }}
            >
              <motion.div
                style={{
                  position: "absolute",
                  width: 320,
                  height: 320,
                  borderRadius: "50%",
                  background: "radial-gradient(circle, #80dfbc24, transparent 70%)",
                  top: -120,
                  right: "10%",
                  pointerEvents: "none",
                }}
                animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              />
              <span className="kicker">Your next great idea starts here</span>
              <h2>Make better work your everyday.</h2>
              <p>Discover your new writing and SEO workspace.</p>
              <motion.div
                style={{ display: "inline-block" }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
              >
                <Link className="btn" href="/#workspace">
                  Explore free tools ↗
                </Link>
              </motion.div>
            </motion.div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
