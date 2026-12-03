import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, hashPassword } from "@/lib/auth";
import { findUserByEmail, toPublicUser, updateUserById } from "@/lib/db";

const ProfileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().optional(),
  plan: z.enum(["free", "pro"]).optional(),
  password: z.string().min(8).max(128).optional(),
});

export async function PATCH(req: Request) {
  const current = await getSessionUser();
  if (!current) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = ProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    if (parsed.data.email && parsed.data.email.toLowerCase() !== current.email) {
      const taken = await findUserByEmail(parsed.data.email);
      if (taken && taken.id !== current.id) {
        return NextResponse.json(
          { error: "Email is already used by another account." },
          { status: 409 }
        );
      }
    }

    const updates: Parameters<typeof updateUserById>[1] = {};
    if (parsed.data.name) updates.name = parsed.data.name;
    if (parsed.data.email) updates.email = parsed.data.email;
    if (parsed.data.plan) updates.plan = parsed.data.plan;
    if (parsed.data.password) {
      updates.passwordHash = await hashPassword(parsed.data.password);
    }

    const updated = await updateUserById(current.id, updates);
    if (!updated) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    return NextResponse.json({ user: toPublicUser(updated) });
  } catch {
    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}
