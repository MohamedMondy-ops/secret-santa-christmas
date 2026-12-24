import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, isHttpsRequest } from "@/lib/crypto";

export async function POST(req: NextRequest) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(req.headers, req.url),
    path: "/",
    maxAge: 0,
  });
  return response;
}
