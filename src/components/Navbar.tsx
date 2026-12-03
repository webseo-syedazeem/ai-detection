"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BrandMark } from "./Icons";
import { useApp } from "./MotionPrimitives";

export function Navbar() {
  const { user, setUser, toast } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDrop, setOpenDrop] = useState<"ai" | "seo" | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
      <div className="announcement">
        Four essential tools. One intelligent workspace.{" "}
        <Link href="/#tools">Explore the toolkit →</Link>
      </div>

      <header className={`nav${scrolled ? " scrolled" : ""}`}>
        <div className="wrap">
          <Link className="logo" href="/">
            <BrandMark />
            <span>
              textrank<span style={{ color: "#126b55" }}>.</span>
            </span>
          </Link>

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
                AI Tools ▾
              </button>
              <AnimatePresence>
                {openDrop === "ai" && (
                  <motion.div
                    className="menu"
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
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
                SEO Tools ▾
              </button>
              <AnimatePresence>
                {openDrop === "seo" && (
                  <motion.div
                    className="menu"
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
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

            <Link href="/pricing">Pricing</Link>
            <Link href="/resources">Resources</Link>
            <Link href="/#faq">FAQs</Link>

            {mobileOpen && (
              <div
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
                    <Link className="btn" href="/dashboard" style={{ flex: 1 }}>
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
              </div>
            )}
          </nav>

          <div className="actions">
            {user ? (
              <>
                <Link className="btn" href="/dashboard">
                  Dashboard
                </Link>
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
                <Link className="btn" href="/signup">
                  Start for free ↗
                </Link>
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
      </header>
    </>
  );
}
