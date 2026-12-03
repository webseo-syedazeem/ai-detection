import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDbStatus } from "@/lib/db";

export async function GET() {
  const [user, database] = await Promise.all([getSessionUser(), getDbStatus()]);
  return NextResponse.json({ user, database });
}
