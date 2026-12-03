import type { MetadataRoute } from "next";
import { ARTICLES } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "https://ai-detection-webseo.vercel.app";

  const routes = [
    "",
    "/ai-detector",
    "/ai-humanizer",
    "/da-checker",
    "/traffic-checker",
    "/pricing",
    "/resources",
    "/contact",
    "/privacy",
    "/terms",
  ];

  const entries: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  for (const article of ARTICLES) {
    entries.push({
      url: `${base}/article/${article.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return entries;
}
