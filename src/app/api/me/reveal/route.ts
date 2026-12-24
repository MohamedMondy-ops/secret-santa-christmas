import { NextRequest, NextResponse } from "next/server";
import { PARTICIPANT_COOKIE_NAME, verifySessionToken } from "@/lib/crypto";
import { markParticipantRevealed } from "@/lib/store";

export async function POST(req: NextRequest) {
  const token = req.cookies.get(PARTICIPANT_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session || session.role !== "participant") {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  await markParticipantRevealed(session.participantId);
  return NextResponse.json({ ok: true });
}
