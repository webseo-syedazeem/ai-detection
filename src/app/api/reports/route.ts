import { NextResponse } from "next/server";
import { getGuestSessionId, getSessionUser } from "@/lib/auth";
import { deleteReportsForOwner, listReports } from "@/lib/db";

export async function GET(req: Request) {
  const [user, sessionId] = await Promise.all([
    getSessionUser(),
    getGuestSessionId(),
  ]);

  const reports = await listReports({
    userId: user?.id || null,
    sessionId,
    limit: 100,
  });

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();

  const filtered = q
    ? reports.filter(
        (r) =>
          r.label.toLowerCase().includes(q) ||
          r.toolSlug.toLowerCase().includes(q) ||
          r.input.toLowerCase().includes(q)
      )
    : reports;

  return NextResponse.json({ reports: filtered });
}

export async function DELETE() {
  const [user, sessionId] = await Promise.all([
    getSessionUser(),
    getGuestSessionId(),
  ]);

  const deleted = await deleteReportsForOwner({
    userId: user?.id || null,
    sessionId,
  });

  return NextResponse.json({ ok: true, deleted });
}
