import { NextResponse } from "next/server";
import { z } from "zod";
import {
  attachGuestCookie,
  getOrCreateGuestSessionId,
  getSessionUser,
} from "@/lib/auth";
import { createReport } from "@/lib/db";
import { detectAiContent } from "@/lib/engines/detector";

const DetectSchema = z.object({
  text: z.string().trim().min(20, "Please enter at least 10 words."),
});

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = DetectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const user = await getSessionUser();
    const maxWords = user?.plan === "pro" ? 5000 : 1000;
    const words = countWords(parsed.data.text);

    if (words < 10 || words > maxWords) {
      return NextResponse.json(
        {
          error: `Please enter between 10 and ${maxWords.toLocaleString()} words (current: ${words}).`,
        },
        { status: 400 }
      );
    }

    const result = await detectAiContent(parsed.data.text);
    const guest = await getOrCreateGuestSessionId();

    const outputText = [
      `AI Likelihood: ${result.aiScore}% | Human Score: ${result.humanScore}%`,
      `Perplexity: ${result.perplexity}/100 | Burstiness: ${result.burstiness}/100`,
      `Flagged Phrases: ${result.flaggedPhrases.length}`,
      `Summary: ${result.summary}`,
    ].join("\n");

    const report = await createReport({
      userId: user?.id || null,
      sessionId: guest.sessionId,
      toolIndex: 0,
      toolSlug: "ai-detector",
      label:
        parsed.data.text.slice(0, 48) +
        (parsed.data.text.length > 48 ? "…" : ""),
      input: parsed.data.text,
      outputText,
      mode: result.engine,
      resultData: result,
    });

    const headers = new Headers();
    if (guest.isNew) {
      attachGuestCookie(headers, guest.sessionId);
    }

    return NextResponse.json({ report, result }, { headers });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to analyze text.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
