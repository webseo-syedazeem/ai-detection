import { NextResponse } from "next/server";
import { z } from "zod";
import { upsertSubscriber } from "@/lib/db";

const SubscribeSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  planInterest: z.string().trim().max(50).default("pro"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SubscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    const sub = await upsertSubscriber(parsed.data);
    return NextResponse.json(
      { ok: true, subscriber: sub, message: "Subscribed successfully." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to save subscription." },
      { status: 500 }
    );
  }
}
