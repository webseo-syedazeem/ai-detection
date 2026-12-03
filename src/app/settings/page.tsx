"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/MotionPrimitives";

export default function SettingsPage() {
  const { user, authLoading, setUser, toast } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload: Record<string, string> = { name, email };
      if (password.trim()) payload.password = password;

      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update profile.");
        return;
      }
      setUser(data.user);
      setPassword("");
      toast("Account settings updated");
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">DASHBOARD</div>
          <h1>Account settings</h1>
          <p>Manage your TextRank profile and security preferences.</p>
        </div>
      </div>

      <div className="pagebody">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <DashboardShell>
            <div className="panel">
              {authLoading ? (
                <p>Loading profile…</p>
              ) : !user ? (
                <div>
                  <h2>Sign in required</h2>
                  <p>Sign in or create an account to manage profile settings.</p>
                  <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                    <Link className="btn" href="/login">
                      Sign in
                    </Link>
                    <Link className="btn light" href="/signup">
                      Create account
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <h2>Personal information</h2>
                  {error && <div className="notice error">{error}</div>}
                  <form
                    className="pageform"
                    style={{ marginTop: 16 }}
                    onSubmit={handleSave}
                  >
                    <label>
                      Full name
                      <input
                        name="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </label>
                    <label>
                      Email address
                      <input
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </label>
                    <label>
                      New password (optional)
                      <input
                        name="password"
                        type="password"
                        minLength={8}
                        placeholder="Leave blank to keep current password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </label>
                    <button type="submit" className="btn" disabled={saving}>
                      {saving ? "Saving…" : "Save profile"}
                    </button>
                  </form>
                </>
              )}
            </div>
          </DashboardShell>
        </motion.div>
      </div>
    </main>
  );
}
