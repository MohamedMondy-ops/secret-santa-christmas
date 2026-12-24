import { NextRequest, NextResponse } from "next/server";
import { PARTICIPANT_COOKIE_NAME, verifySessionToken } from "@/lib/crypto";
import { updateParticipantWishlist } from "@/lib/store";

export async function PATCH(req: NextRequest) {
  const token = req.cookies.get(PARTICIPANT_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session || session.role !== "participant") {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const wishlist = typeof body?.wishlist === "string" ? body.wishlist : "";
    const saved = await updateParticipantWishlist(session.participantId, wishlist);
    return NextResponse.json({ wishlist: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save wishlist.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
