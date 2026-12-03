import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTICLES } from "@/lib/content";
import { Reveal } from "@/components/MotionPrimitives";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article =
    ARTICLES.find((a) => a.slug === slug) ||
    ARTICLES[Number(slug)];

  if (!article) {
    notFound();
  }

  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">
            {article.category} · {article.readTime}
          </div>
          <h1>{article.title}</h1>
          <p>{article.excerpt}</p>
        </div>
      </div>

      <div className="pagebody">
        <Reveal>
          <div className="panel" style={{ maxWidth: 840, margin: "0 auto" }}>
            {article.sections.map((sec) => (
              <section key={sec.heading} style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 22, marginBottom: 8 }}>{sec.heading}</h2>
                <p style={{ fontSize: 16 }}>{sec.body}</p>
              </section>
            ))}

            <div
              style={{
                display: "flex",
                gap: 12,
                flexWrap: "wrap",
                paddingTop: 18,
                borderTop: "1px solid var(--line)",
              }}
            >
              <Link className="btn" href="/resources">
                Back to resources
              </Link>
              <Link className="btn light" href="/ai-detector">
                Open AI Detector →
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
