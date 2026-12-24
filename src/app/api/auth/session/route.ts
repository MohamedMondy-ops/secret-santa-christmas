import { NextRequest, NextResponse } from "next/server";
import { PARTICIPANT_COOKIE_NAME, verifySessionToken } from "@/lib/crypto";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(PARTICIPANT_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  const authenticated = Boolean(session && session.role === "participant");
  return NextResponse.json(
    { authenticated },
    { headers: { "Cache-Control": "no-store" } }
  );
}
