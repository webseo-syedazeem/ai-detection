import { NextResponse } from "next/server";
import { getDbStatus } from "@/lib/db";

export async function GET() {
  const db = await getDbStatus();
  return NextResponse.json({
    ok: true,
    service: "textrank",
    database: db,
    timestamp: new Date().toISOString(),
  });
}
