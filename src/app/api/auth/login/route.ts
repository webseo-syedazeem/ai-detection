import { NextResponse } from "next/server";
import { z } from "zod";
import {
  claimSessionReportsForUser,
  findUserByEmail,
  toPublicUser,
} from "@/lib/db";
import {
  getGuestSessionId,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";

const LoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(parsed.data.email);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const guestSid = await getGuestSessionId();
    if (guestSid) {
      await claimSessionReportsForUser(guestSid, user.id);
    }

    await setSessionCookie(user.id);

    return NextResponse.json({ user: toPublicUser(user) });
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
