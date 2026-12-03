import { NextResponse } from "next/server";
import { z } from "zod";
import {
  attachGuestCookie,
  getOrCreateGuestSessionId,
  getSessionUser,
} from "@/lib/auth";
import { createReport } from "@/lib/db";
import { analyzeWebsiteTraffic } from "@/lib/engines/seo-analyzer";

const DomainSchema = z.object({
  domain: z.string().trim().min(3, "Please enter a valid domain name.").max(255),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = DomainSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid domain" },
        { status: 400 }
      );
    }

    const result = await analyzeWebsiteTraffic(parsed.data.domain);
    const user = await getSessionUser();
    const guest = await getOrCreateGuestSessionId();

    const outputText = [
      `Domain: ${result.domain}`,
      `Estimated Monthly Visits: ${result.estimatedMonthlyVisits.toLocaleString()}`,
      `Organic Traffic: ${result.organicTraffic.toLocaleString()} | Organic Keywords: ${result.organicKeywords.toLocaleString()}`,
      `Visibility Score: ${result.visibilityScore}/100 | Bounce Rate: ${result.bounceRate}%`,
      `Sitemap URLs: ${result.sitemapUrlsCount} | Response: ${result.responseTimeMs}ms`,
    ].join("\n");

    const report = await createReport({
      userId: user?.id || null,
      sessionId: guest.sessionId,
      toolIndex: 3,
      toolSlug: "traffic-checker",
      label: result.domain,
      input: result.domain,
      outputText,
      mode: result.source,
      resultData: result,
    });

    const headers = new Headers();
    if (guest.isNew) {
      attachGuestCookie(headers, guest.sessionId);
    }

    return NextResponse.json({ report, result }, { headers });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to analyze website traffic.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
