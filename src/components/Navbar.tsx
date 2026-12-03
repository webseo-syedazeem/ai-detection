"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { BrandMark } from "./Icons";
import { useApp } from "./MotionPrimitives";

export function Navbar() {
  const { user, setUser, toast } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDrop, setOpenDrop] = useState<"ai" | "seo" | null>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);
  });

  useEffect(() => {
    setMobileOpen(false);
    setOpenDrop(null);
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    toast("Signed out successfully");
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <div className={`announcement${scrolled ? " hidden-on-scroll" : ""}`}>
        Four essential tools. One intelligent workspace.{" "}
        <Link href="/#tools">Explore the toolkit →</Link>
      </div>

      <motion.div
        className={`nav-outer${scrolled ? " scrolled" : ""}`}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="nav">
          <div className="wrap">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
            >
              <Link className="logo" href="/">
                <motion.span
                  style={{ display: "inline-flex" }}
                  animate={{ scale: scrolled ? 0.9 : 1 }}
                  transition={{ duration: 0.25 }}
                >
                  <BrandMark />
                </motion.span>
                <span>
                  textrank<span style={{ color: "#126b55" }}>.</span>
                </span>
              </Link>
            </motion.div>

            <nav className={`links${mobileOpen ? " open" : ""}`} id="navlinks">
              <div
                className="drop"
                onMouseEnter={() => setOpenDrop("ai")}
                onMouseLeave={() => setOpenDrop(null)}
              >
                <button
                  type="button"
                  aria-expanded={openDrop === "ai"}
                  onClick={() => setOpenDrop(openDrop === "ai" ? null : "ai")}
                >
                  AI Tools{" "}
                  <motion.span
                    style={{ display: "inline-block" }}
                    animate={{ rotate: openDrop === "ai" ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    ▾
                  </motion.span>
                </button>
                <AnimatePresence>
                  {openDrop === "ai" && (
                    <motion.div
                      className="menu"
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link href="/ai-detector">
                        AI Detector
                        <small>Review AI-like writing patterns</small>
                      </Link>
                      <Link href="/ai-humanizer">
                        AI Humanizer
                        <small>Refine voice and readability</small>
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div
                className="drop"
                onMouseEnter={() => setOpenDrop("seo")}
                onMouseLeave={() => setOpenDrop(null)}
              >
                <button
                  type="button"
                  aria-expanded={openDrop === "seo"}
                  onClick={() => setOpenDrop(openDrop === "seo" ? null : "seo")}
                >
                  SEO Tools{" "}
                  <motion.span
                    style={{ display: "inline-block" }}
                    animate={{ rotate: openDrop === "seo" ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    ▾
                  </motion.span>
                </button>
                <AnimatePresence>
                  {openDrop === "seo" && (
                    <motion.div
                      className="menu"
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link href="/da-checker">
                        DA Checker
                        <small>Explore website authority</small>
                      </Link>
                      <Link href="/traffic-checker">
                        Traffic Checker
                        <small>Understand search visibility</small>
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {[
                { href: "/pricing", label: "Pricing" },
                { href: "/resources", label: "Resources" },
                { href: "/#faq", label: "FAQs" },
              ].map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="nav-link-item"
                    style={{ color: isActive ? "#80dfbc" : undefined }}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="navActiveUnderline"
                        className="nav-link-underline"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}

              <AnimatePresence>
                {mobileOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{
                      display: "flex",
                      gap: 12,
                      paddingTop: 12,
                      borderTop: "1px solid #304056",
                      marginTop: 4,
                    }}
                  >
                    {user ? (
                      <>
                        <Link
                          className="btn"
                          href="/dashboard"
                          style={{ flex: 1 }}
                        >
                          Dashboard
                        </Link>
                        <button
                          type="button"
                          className="btn light"
                          onClick={handleLogout}
                        >
                          Sign out
                        </button>
                      </>
                    ) : (
                      <>
                        <Link className="btn light" href="/login" style={{ flex: 1 }}>
                          Log in
                        </Link>
                        <Link className="btn" href="/signup" style={{ flex: 1 }}>
                          Start free ↗
                        </Link>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </nav>

            <div className="actions">
              {user ? (
                <>
                  <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                    <Link className="btn" href="/dashboard">
                      Dashboard
                    </Link>
                  </motion.div>
                  <button
                    type="button"
                    className="textbtn"
                    onClick={handleLogout}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link className="textbtn" href="/login">
                    Log in
                  </Link>
                  <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                    <Link className="btn" href="/signup">
                      Start for free ↗
                    </Link>
                  </motion.div>
                </>
              )}
            </div>

            <button
              type="button"
              className="mobile"
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? "✕" : "☰"}
            </button>
          </div>

          <motion.div
            className="nav-progress"
            style={{ scaleX }}
            aria-hidden="true"
          />
        </header>
      </motion.div>
    </>
  );
}
