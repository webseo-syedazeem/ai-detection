import { NextResponse } from "next/server";
import { z } from "zod";
import { createPasswordReset, findUserByEmail } from "@/lib/db";

const ResetSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(parsed.data.email);
    if (user) {
      await createPasswordReset(parsed.data.email);
    }

    return NextResponse.json({
      ok: true,
      message:
        "If an account exists for that email, a password reset request has been logged.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
