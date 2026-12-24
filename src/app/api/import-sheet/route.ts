import { NextRequest, NextResponse } from "next/server";
import { parseCsvOrPlainText } from "@/lib/sheet-parser";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";

    if (!rawUrl) {
      return NextResponse.json({ error: "Google Sheets URL is required." }, { status: 400 });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: "Invalid URL format." }, { status: 400 });
    }

    // Strict host allowlist to prevent SSRF
    if (parsedUrl.hostname !== "docs.google.com") {
      return NextResponse.json(
        { error: "Only public Google Sheets URLs (docs.google.com) are supported." },
        { status: 400 }
      );
    }

    const match = parsedUrl.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (!match) {
      return NextResponse.json(
        { error: "Could not find a Google Sheet ID in that URL." },
        { status: 400 }
      );
    }

    const sheetId = match[1];
    const gidMatch =
      parsedUrl.searchParams.get("gid") ||
      (parsedUrl.hash.match(/gid=(\d+)/)?.[1] ?? "");

    const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${
      gidMatch ? `&gid=${encodeURIComponent(gidMatch)}` : ""
    }`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(csvUrl, {
      signal: controller.signal,
      headers: { Accept: "text/csv,text/plain" },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json(
        {
          error:
            "Could not fetch the Google Sheet. Make sure sharing is set to 'Anyone with the link can view'.",
        },
        { status: 400 }
      );
    }

    const csvText = await res.text();
    if (csvText.trim().startsWith("<!DOCTYPE html") || csvText.includes("accounts.google.com")) {
      return NextResponse.json(
        {
          error:
            "This Google Sheet is private. Set sharing to 'Anyone with the link can view', or download it as Excel/CSV and upload it directly.",
        },
        { status: 400 }
      );
    }

    const result = parseCsvOrPlainText(csvText);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to import Google Sheet. Try downloading as .xlsx or .csv and uploading it." },
      { status: 500 }
    );
  }
}
