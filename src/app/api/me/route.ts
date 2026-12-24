import { NextRequest, NextResponse } from "next/server";
import { PARTICIPANT_COOKIE_NAME, verifySessionToken } from "@/lib/crypto";
import { getParticipantMeView } from "@/lib/store";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(PARTICIPANT_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session || session.role !== "participant") {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const data = await getParticipantMeView(session.participantId);
  if (!data) {
    return NextResponse.json({ error: "Session no longer valid." }, { status: 401 });
  }

  // Strictly returns only the participant's own profile, event info, and
  // the single recipient they are buying a gift for. Never reveals their giver.
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
