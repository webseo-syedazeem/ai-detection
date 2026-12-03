import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ARTICLES } from "@/lib/content";
import { ToolIcon } from "@/components/Icons";
import { StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Resources & Guides — TextRank",
  description:
    "Practical guides on AI detection, natural writing editing, and domain authority SEO.",
};

export default function ResourcesPage() {
  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">THE KNOWLEDGE HUB</div>
          <h1>Learn something useful today.</h1>
          <p>Practical guidance for writing clarity and SEO strategy.</p>
        </div>
      </div>

      <div className="pagebody">
        <StaggerGrid
          className="grid"
          style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}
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
                <p>{a.excerpt}</p>
                <Link href={`/article/${a.slug}`}>Read guide →</Link>
              </article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </main>
  );
}
