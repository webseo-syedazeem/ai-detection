"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "./MotionPrimitives";

export function AuthPageView({
  mode,
}: {
  mode: "login" | "signup" | "forgot-password";
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser, toast } = useApp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  const isSignup = mode === "signup";
  const isReset = mode === "forgot-password";
  const requestedPlan =
    searchParams.get("plan") === "pro" ? "pro" : "free";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDoneMessage(null);
    setSubmitting(true);

    try {
      if (isReset) {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Unable to send reset request.");
        } else {
          setDoneMessage(data.message);
          toast("Password recovery recorded");
        }
        return;
      }

      const endpoint = isSignup ? "/api/auth/signup" : "/api/auth/login";
      const payload = isSignup
        ? { name, email, password, plan: requestedPlan }
        : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }

      setUser(data.user);
      toast(isSignup ? "Account created!" : "Welcome back!");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">YOUR ACCOUNT</div>
          <h1>
            {isReset
              ? "Reset your password"
              : isSignup
                ? "Create your account"
                : "Welcome back"}
          </h1>
          <p>Your personal AI writing workspace.</p>
        </div>
      </div>

      <div className="pagebody">
        <motion.div
          className="authgrid"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="authart">
            <span className="kicker" style={{ color: "#80dfbc" }}>
              TEXTRANK.
            </span>
            <h2>Make better work your everyday.</h2>
            <p>
              Two focused AI tools, a single workspace, and a clearer view of
              your content.
            </p>
            <p>
              ✓ Saved MongoDB report history
              <br />✓ AI Detector &amp; AI Humanizer workspace
              <br />✓ Full report exports &amp; tracking
            </p>
          </div>

          <div className="authform">
            <h2>
              {isReset
                ? "Password recovery"
                : isSignup
                  ? "Get started for free"
                  : "Sign in"}
            </h2>
            <p>
              {isReset
                ? "Enter your email to request password recovery."
                : isSignup
                  ? requestedPlan === "pro"
                    ? "Create your account with Professional workspace access."
                    : "Create your TextRank account to sync reports across devices."
                  : "Sign in to access your saved analyses and workspace settings."}
            </p>

            {error && <div className="notice error">{error}</div>}
            {doneMessage && <div className="notice">{doneMessage}</div>}

            <form
              className="pageform"
              style={{ marginTop: 18 }}
              onSubmit={handleSubmit}
            >
              {isSignup && (
                <label>
                  Full name
                  <input
                    name="name"
                    autoComplete="name"
                    required
                    placeholder="Alex Morgan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
              )}

              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              {!isReset && (
                <>
                  <label>
                    Password
                    <input
                      type={showPass ? "text" : "password"}
                      name="password"
                      minLength={8}
                      autoComplete={
                        isSignup ? "new-password" : "current-password"
                      }
                      required
                      placeholder="At least 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </label>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      flexDirection: "row",
                      gap: 8,
                      fontWeight: 500,
                    }}
                  >
                    <input
                      style={{ width: "auto" }}
                      type="checkbox"
                      checked={showPass}
                      onChange={(e) => setShowPass(e.target.checked)}
                    />
                    Show password
                  </label>
                </>
              )}

              <button type="submit" className="btn" disabled={submitting}>
                {submitting
                  ? "Please wait…"
                  : isReset
                    ? "Request reset →"
                    : isSignup
                      ? "Create account →"
                      : "Sign in to workspace →"}
              </button>
            </form>

            <p style={{ marginTop: 18 }}>
              {isReset ? (
                <Link className="inline" href="/login">
                  Back to login
                </Link>
              ) : isSignup ? (
                <>
                  Already registered?{" "}
                  <Link className="inline" href="/login">
                    Sign in
                  </Link>
                </>
              ) : (
                <>
                  New to TextRank?{" "}
                  <Link className="inline" href="/signup">
                    Create account
                  </Link>{" "}
                  ·{" "}
                  <Link className="inline" href="/forgot-password">
                    Forgot password?
                  </Link>
                </>
              )}
            </p>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
