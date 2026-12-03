import { NextResponse } from "next/server";
import { z } from "zod";
import {
  attachGuestCookie,
  getOrCreateGuestSessionId,
  getSessionUser,
} from "@/lib/auth";
import { createReport } from "@/lib/db";
import { humanizeText } from "@/lib/engines/humanizer";

const HumanizeSchema = z.object({
  text: z.string().trim().min(20, "Please enter at least 10 words."),
  tone: z.enum(["Natural", "Professional", "Simple", "Academic"]).default("Natural"),
});

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = HumanizeSchema.safeParse(body);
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

    const result = await humanizeText(parsed.data.text, parsed.data.tone);
    const guest = await getOrCreateGuestSessionId();

    const report = await createReport({
      userId: user?.id || null,
      sessionId: guest.sessionId,
      toolIndex: 1,
      toolSlug: "ai-humanizer",
      label:
        parsed.data.text.slice(0, 48) +
        (parsed.data.text.length > 48 ? "…" : ""),
      input: parsed.data.text,
      outputText: result.humanizedText,
      mode: parsed.data.tone,
      resultData: result,
    });

    const headers = new Headers();
    if (guest.isNew) {
      attachGuestCookie(headers, guest.sessionId);
    }

    return NextResponse.json({ report, result }, { headers });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to humanize text.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
