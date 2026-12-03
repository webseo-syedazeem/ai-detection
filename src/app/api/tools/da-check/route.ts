import { NextResponse } from "next/server";
import { z } from "zod";
import {
  attachGuestCookie,
  getOrCreateGuestSessionId,
  getSessionUser,
} from "@/lib/auth";
import { createReport } from "@/lib/db";
import { analyzeDomainAuthority } from "@/lib/engines/seo-analyzer";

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

    const result = await analyzeDomainAuthority(parsed.data.domain);
    const user = await getSessionUser();
    const guest = await getOrCreateGuestSessionId();

    const outputText = [
      `Domain: ${result.domain}`,
      `Domain Authority: ${result.domainAuthority} | Page Authority: ${result.pageAuthority}`,
      `Trust Score: ${result.trustScore} | Spam Score: ${result.spamScore}%`,
      `HTTP Status: ${result.httpStatus} (${result.responseTimeMs}ms) | SSL: ${result.sslValid ? "Valid" : "Missing"}`,
      `Domain Age: ${result.domainAgeYears !== null ? `${result.domainAgeYears} yrs` : "N/A"} | CDN: ${result.cdnProvider || "Direct"}`,
    ].join("\n");

    const report = await createReport({
      userId: user?.id || null,
      sessionId: guest.sessionId,
      toolIndex: 2,
      toolSlug: "da-checker",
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
      err instanceof Error ? err.message : "Failed to inspect domain.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
