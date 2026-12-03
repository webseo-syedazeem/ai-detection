import { NextResponse } from "next/server";
import { z } from "zod";
import {
  claimSessionReportsForUser,
  createUser,
  findUserByEmail,
  toPublicUser,
} from "@/lib/db";
import {
  getGuestSessionId,
  hashPassword,
  setSessionCookie,
} from "@/lib/auth";

const SignupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  plan: z.enum(["free", "pro"]).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const existing = await findUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      plan: parsed.data.plan || "free",
    });

    const guestSid = await getGuestSessionId();
    if (guestSid) {
      await claimSessionReportsForUser(guestSid, user.id);
    }

    await setSessionCookie(user.id);

    return NextResponse.json({ user: toPublicUser(user) }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not create account.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
