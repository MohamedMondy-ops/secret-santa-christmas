import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifySessionToken } from "@/lib/crypto";
import { resetParticipantPassword } from "@/lib/store";

export async function POST(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const participantId =
      typeof body?.participantId === "string" ? body.participantId.trim() : "";

    if (!participantId) {
      return NextResponse.json(
        { error: "participantId is required." },
        { status: 400 }
      );
    }

    const updated = await resetParticipantPassword(session.eventId, participantId);
    if (!updated) {
      return NextResponse.json(
        { error: "Participant not found in this event." },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Failed to reset password." },
      { status: 500 }
    );
  }
}
