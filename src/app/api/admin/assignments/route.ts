import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifySessionToken } from "@/lib/crypto";
import { updateEventAssignments } from "@/lib/store";

export async function PUT(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const assignments = Array.isArray(body?.assignments) ? body.assignments : [];
    const updated = await updateEventAssignments(session.eventId, assignments);
    return NextResponse.json({ assignments: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update assignments.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
