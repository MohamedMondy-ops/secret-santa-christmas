import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifySessionToken } from "@/lib/crypto";
import { getAdminEventSummary } from "@/lib/store";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  const soft = req.nextUrl.searchParams.get("soft") === "1";

  if (!session || session.role !== "admin") {
    if (soft) {
      return NextResponse.json(
        { authenticated: false, summary: null },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const summary = await getAdminEventSummary(session.eventId);
  if (!summary) {
    if (soft) {
      return NextResponse.json(
        { authenticated: false, summary: null },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  return NextResponse.json(soft ? { authenticated: true, summary } : summary, {
    headers: { "Cache-Control": "no-store" },
  });
}
