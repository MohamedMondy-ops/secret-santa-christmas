import { NextRequest, NextResponse } from "next/server";
import {
  isHttpsRequest,
  PARTICIPANT_COOKIE_NAME,
  signSessionToken,
} from "@/lib/crypto";
import { checkRateLimit, clearRateLimit } from "@/lib/rate-limit";
import { authenticateParticipant } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password.trim() : "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rateKey = `login:${ip}:${username.toLowerCase()}`;
    if (!checkRateLimit(rateKey, 15, 10 * 60 * 1000)) {
      return NextResponse.json(
        { error: "Too many sign-in attempts. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const auth = await authenticateParticipant(username, password);
    if (!auth) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    clearRateLimit(rateKey);

    const token = signSessionToken({
      role: "participant",
      participantId: auth.participantId,
      eventId: auth.eventId,
    });

    const response = NextResponse.json({ ok: true });
    response.cookies.set(PARTICIPANT_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(req.headers, req.url),
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process sign-in request." },
      { status: 500 }
    );
  }
}
