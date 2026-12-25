import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  isHttpsRequest,
  signSessionToken,
} from "@/lib/crypto";
import { createEventWithDraw } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      description,
      budget,
      exchangeDate,
      adminPin,
      preventMutualPairs,
      pinnedByIndex,
      participants,
    } = body ?? {};

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "Event title is required." },
        { status: 400 }
      );
    }

    if (!adminPin || typeof adminPin !== "string" || adminPin.trim().length < 4) {
      return NextResponse.json(
        { error: "Admin PIN must be at least 4 characters." },
        { status: 400 }
      );
    }

    if (!Array.isArray(participants) || participants.length < 3) {
      return NextResponse.json(
        { error: "At least 3 participants are required for a Secret Santa draw." },
        { status: 400 }
      );
    }

    const result = await createEventWithDraw({
      title,
      description: typeof description === "string" ? description : "",
      budget: typeof budget === "string" ? budget : "",
      exchangeDate: typeof exchangeDate === "string" ? exchangeDate : null,
      adminPin,
      preventMutualPairs: preventMutualPairs !== false,
      pinnedByIndex:
        pinnedByIndex && typeof pinnedByIndex === "object" ? pinnedByIndex : {},
      participants,
    });

    const token = signSessionToken({
      role: "admin",
      eventId: result.event.id,
      slug: result.event.slug,
    });

    const response = NextResponse.json(result, { status: 201 });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(req.headers, req.url),
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });

    return response;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create Secret Santa draw.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
