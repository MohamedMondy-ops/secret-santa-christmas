import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  isHttpsRequest,
  signSessionToken,
} from "@/lib/crypto";
import { checkRateLimit, clearRateLimit } from "@/lib/rate-limit";
import { authenticateAdmin, getAdminEventSummary } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventSlug =
      typeof body?.eventSlug === "string" ? body.eventSlug.trim() : "";
    const adminPin =
      typeof body?.adminPin === "string" ? body.adminPin.trim() : "";

    if (!eventSlug || !adminPin) {
      return NextResponse.json(
        { error: "Event code and organizer PIN are required." },
        { status: 400 }
      );
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rateKey = `admin:${ip}:${eventSlug.toLowerCase()}`;
    if (!checkRateLimit(rateKey, 15, 10 * 60 * 1000)) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429 }
      );
    }

    const auth = await authenticateAdmin(eventSlug, adminPin);
    if (!auth) {
      return NextResponse.json(
        { error: "Invalid event code or organizer PIN." },
        { status: 401 }
      );
    }

    clearRateLimit(rateKey);
    const summary = await getAdminEventSummary(auth.eventId);
    if (!summary) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const token = signSessionToken({
      role: "admin",
      eventId: auth.eventId,
      slug: auth.slug,
    });

    const response = NextResponse.json(summary);
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(req.headers, req.url),
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in to organizer panel." },
      { status: 500 }
    );
  }
}
