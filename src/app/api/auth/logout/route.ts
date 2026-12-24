import { NextRequest, NextResponse } from "next/server";
import { isHttpsRequest, PARTICIPANT_COOKIE_NAME } from "@/lib/crypto";

export async function POST(req: NextRequest) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(PARTICIPANT_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(req.headers, req.url),
    path: "/",
    maxAge: 0,
  });
  return response;
}
