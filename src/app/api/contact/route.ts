import { NextResponse } from "next/server";
import { z } from "zod";
import { createContactSubmission } from "@/lib/db";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email address"),
  subject: z.string().trim().min(2, "Please enter a subject").max(160),
  message: z.string().trim().min(10, "Please enter a message (10+ characters)").max(4000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ContactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact submission" },
        { status: 400 }
      );
    }

    const submission = await createContactSubmission(parsed.data);
    return NextResponse.json(
      { ok: true, id: submission.id, message: "Your message has been received." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit message right now." },
      { status: 500 }
    );
  }
}
