"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/components/MotionPrimitives";

export default function ContactPage() {
  const { toast } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send message.");
        return;
      }
      setSent(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      toast("Message submitted successfully");
    } catch {
      setError("Network error while sending your message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">SUPPORT</div>
          <h1>Contact us</h1>
          <p>Tell us how we can help with your writing or SEO workflow.</p>
        </div>
      </div>

      <div className="pagebody">
        <motion.div
          className="panel"
          style={{ maxWidth: 740, margin: "0 auto" }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2>Send a message</h2>
          {sent && (
            <div className="notice">
              Thank you — your message has been saved and our team will reply
              shortly.
            </div>
          )}
          {error && <div className="notice error">{error}</div>}

          <form
            className="pageform"
            style={{ marginTop: 18 }}
            onSubmit={handleSubmit}
          >
            <label>
              Name
              <input
                required
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Email
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Subject
              <input
                required
                placeholder="How can we help?"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </label>
            <label>
              Message
              <textarea
                required
                placeholder="Write your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? "Sending…" : "Send message →"}
            </button>
          </form>
        </motion.div>
      </div>
    </main>
  );
}
