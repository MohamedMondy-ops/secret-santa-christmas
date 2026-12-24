import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import {
  generateEventSlug,
  generateFestivePassword,
  generateUniqueUsername,
  hashSecret,
  verifySecret,
} from "./crypto";
import { createSecretSantaMatching } from "./matching";

export interface EventRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  budget: string;
  exchangeDate: string | null;
  adminCodeHash: string;
  preventMutualPairs: boolean;
  isDrawn: boolean;
  createdAt: string;
}

export interface ParticipantRecord {
  id: string;
  eventId: string;
  displayName: string;
  note: string;
  wishlist: string;
  username: string;
  passwordHash: string;
  hasRevealed: boolean;
  revealedAt: string | null;
  createdAt: string;
}

export interface AssignmentRecord {
  id: string;
  eventId: string;
  giverId: string;
  recipientId: string;
  createdAt: string;
}

export interface CreateEventInput {
  title: string;
  description?: string;
  budget?: string;
  exchangeDate?: string | null;
  adminPin: string;
  preventMutualPairs?: boolean;
  participants: Array<{
    displayName: string;
    note?: string;
    wishlist?: string;
  }>;
}

export interface GeneratedCredential {
  id: string;
  displayName: string;
  note: string;
  username: string;
  password: string;
}

export interface CreateEventResult {
  event: {
    id: string;
    slug: string;
    title: string;
    description: string;
    budget: string;
    exchangeDate: string | null;
    preventMutualPairs: boolean;
    participantCount: number;
    createdAt: string;
  };
  credentials: GeneratedCredential[];
}

export interface ParticipantMeView {
  participant: {
    id: string;
    displayName: string;
    note: string;
    wishlist: string;
    username: string;
    hasRevealed: boolean;
    revealedAt: string | null;
  };
  event: {
    id: string;
    slug: string;
    title: string;
    description: string;
    budget: string;
    exchangeDate: string | null;
  };
  recipient: {
    displayName: string;
    note: string;
    wishlist: string;
  };
}

export interface AdminEventSummary {
  event: {
    id: string;
    slug: string;
    title: string;
    description: string;
    budget: string;
    exchangeDate: string | null;
    preventMutualPairs: boolean;
    createdAt: string;
  };
  stats: {
    totalParticipants: number;
    revealedCount: number;
  };
  participants: Array<{
    id: string;
    displayName: string;
    note: string;
    username: string;
    hasRevealed: boolean;
    revealedAt: string | null;
  }>;
}

export function getStorageMode(): "supabase" | "local" {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    return "supabase";
  }
  return "local";
}

let cachedSupabase: SupabaseClient | null = null;

function getSupabaseAdmin(): SupabaseClient {
  if (cachedSupabase) return cachedSupabase;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase environment variables are not configured.");
  }
  cachedSupabase = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return cachedSupabase;
}

// ============================================================
// Local File Fallback (for local dev / preview before Supabase)
// ============================================================

interface LocalDbShape {
  events: EventRecord[];
  participants: ParticipantRecord[];
  assignments: AssignmentRecord[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), ".data", "secret-santa-local.json");

function readLocalDb(): LocalDbShape {
  try {
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      return { events: [], participants: [], assignments: [] };
    }
    const raw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDbShape>;
    return {
      events: parsed.events ?? [],
      participants: parsed.participants ?? [],
      assignments: parsed.assignments ?? [],
    };
  } catch {
    return { events: [], participants: [], assignments: [] };
  }
}

function writeLocalDb(db: LocalDbShape): void {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

// ============================================================
// Repository Operations
// ============================================================

export async function createEventWithDraw(
  input: CreateEventInput
): Promise<CreateEventResult> {
  const cleaned = input.participants
    .map((p) => ({
      displayName: p.displayName.trim().slice(0, 80),
      note: (p.note || "").trim().slice(0, 140),
      wishlist: (p.wishlist || "").trim().slice(0, 400),
    }))
    .filter((p) => p.displayName.length > 0);

  if (cleaned.length < 3) {
    throw new Error("At least 3 participants are required.");
  }
  if (cleaned.length > 250) {
    throw new Error("Maximum 250 participants per Secret Santa event.");
  }

  const title = input.title.trim().slice(0, 100);
  if (!title) {
    throw new Error("Event title is required.");
  }
  if (!input.adminPin || input.adminPin.trim().length < 4) {
    throw new Error("Admin PIN must be at least 4 characters.");
  }

  const slug = generateEventSlug(title);
  const adminCodeHash = hashSecret(input.adminPin.trim());
  const preventMutualPairs = input.preventMutualPairs ?? true;
  const exchangeDate =
    input.exchangeDate && /^\d{4}-\d{2}-\d{2}$/.test(input.exchangeDate)
      ? input.exchangeDate
      : null;

  if (getStorageMode() === "supabase") {
    return createEventSupabase({
      slug,
      title,
      description: (input.description || "").trim().slice(0, 400),
      budget: (input.budget || "").trim().slice(0, 60),
      exchangeDate,
      adminCodeHash,
      preventMutualPairs,
      participants: cleaned,
    });
  }

  return createEventLocal({
    slug,
    title,
    description: (input.description || "").trim().slice(0, 400),
    budget: (input.budget || "").trim().slice(0, 60),
    exchangeDate,
    adminCodeHash,
    preventMutualPairs,
    participants: cleaned,
  });
}

async function createEventSupabase(params: {
  slug: string;
  title: string;
  description: string;
  budget: string;
  exchangeDate: string | null;
  adminCodeHash: string;
  preventMutualPairs: boolean;
  participants: Array<{ displayName: string; note: string; wishlist: string }>;
}): Promise<CreateEventResult> {
  const sb = getSupabaseAdmin();

  const { data: existingUsers } = await sb
    .from("participants")
    .select("username");
  const usedUsernames = new Set<string>(
    (existingUsers ?? []).map((u: { username: string }) => u.username.toLowerCase())
  );

  const { data: eventRow, error: eventErr } = await sb
    .from("events")
    .insert({
      slug: params.slug,
      title: params.title,
      description: params.description,
      budget: params.budget,
      exchange_date: params.exchangeDate,
      admin_code_hash: params.adminCodeHash,
      prevent_mutual_pairs: params.preventMutualPairs,
      is_drawn: true,
    })
    .select()
    .single();

  if (eventErr || !eventRow) {
    throw new Error(`Failed to create event: ${eventErr?.message || "Unknown error"}`);
  }

  try {
    const staged = params.participants.map((p) => {
      const username = generateUniqueUsername(p.displayName, usedUsernames);
      const plainPassword = generateFestivePassword();
      return {
        displayName: p.displayName,
        note: p.note,
        wishlist: p.wishlist,
        username,
        plainPassword,
        passwordHash: hashSecret(plainPassword),
      };
    });

    const { data: insertedParticipants, error: partErr } = await sb
      .from("participants")
      .insert(
        staged.map((s) => ({
          event_id: eventRow.id,
          display_name: s.displayName,
          note: s.note,
          wishlist: s.wishlist,
          username: s.username,
          password_hash: s.passwordHash,
          has_revealed: false,
        }))
      )
      .select("id, username, display_name, note");

    if (partErr || !insertedParticipants || insertedParticipants.length !== staged.length) {
      throw new Error(`Failed to insert participants: ${partErr?.message || "Mismatch"}`);
    }

    const pairs = createSecretSantaMatching(
      insertedParticipants.map((p: { id: string }) => ({ id: p.id })),
      { preventMutualPairs: params.preventMutualPairs }
    );

    const { error: assignErr } = await sb.from("assignments").insert(
      pairs.map((pair) => ({
        event_id: eventRow.id,
        giver_id: pair.giver.id,
        recipient_id: pair.recipient.id,
      }))
    );

    if (assignErr) {
      throw new Error(`Failed to save Secret Santa assignments: ${assignErr.message}`);
    }

    const byUsername = new Map(staged.map((s) => [s.username, s]));
    const credentials: GeneratedCredential[] = insertedParticipants.map(
      (row: { id: string; username: string; display_name: string; note: string }) => ({
        id: row.id,
        displayName: row.display_name,
        note: row.note,
        username: row.username,
        password: byUsername.get(row.username)?.plainPassword || "",
      })
    );

    return {
      event: {
        id: eventRow.id,
        slug: eventRow.slug,
        title: eventRow.title,
        description: eventRow.description,
        budget: eventRow.budget,
        exchangeDate: eventRow.exchange_date,
        preventMutualPairs: eventRow.prevent_mutual_pairs,
        participantCount: credentials.length,
        createdAt: eventRow.created_at,
      },
      credentials,
    };
  } catch (err) {
    // Roll back event on partial failure (cascades to participants & assignments)
    await sb.from("events").delete().eq("id", eventRow.id);
    throw err;
  }
}

function createEventLocal(params: {
  slug: string;
  title: string;
  description: string;
  budget: string;
  exchangeDate: string | null;
  adminCodeHash: string;
  preventMutualPairs: boolean;
  participants: Array<{ displayName: string; note: string; wishlist: string }>;
}): CreateEventResult {
  const db = readLocalDb();
  const usedUsernames = new Set(db.participants.map((p) => p.username.toLowerCase()));
  const now = new Date().toISOString();

  const event: EventRecord = {
    id: crypto.randomUUID(),
    slug: params.slug,
    title: params.title,
    description: params.description,
    budget: params.budget,
    exchangeDate: params.exchangeDate,
    adminCodeHash: params.adminCodeHash,
    preventMutualPairs: params.preventMutualPairs,
    isDrawn: true,
    createdAt: now,
  };

  const credentials: GeneratedCredential[] = [];
  const newParticipants: ParticipantRecord[] = params.participants.map((p) => {
    const id = crypto.randomUUID();
    const username = generateUniqueUsername(p.displayName, usedUsernames);
    const plainPassword = generateFestivePassword();
    credentials.push({
      id,
      displayName: p.displayName,
      note: p.note,
      username,
      password: plainPassword,
    });
    return {
      id,
      eventId: event.id,
      displayName: p.displayName,
      note: p.note,
      wishlist: p.wishlist,
      username,
      passwordHash: hashSecret(plainPassword),
      hasRevealed: false,
      revealedAt: null,
      createdAt: now,
    };
  });

  const pairs = createSecretSantaMatching(newParticipants, {
    preventMutualPairs: params.preventMutualPairs,
  });

  const newAssignments: AssignmentRecord[] = pairs.map((pair) => ({
    id: crypto.randomUUID(),
    eventId: event.id,
    giverId: pair.giver.id,
    recipientId: pair.recipient.id,
    createdAt: now,
  }));

  db.events.push(event);
  db.participants.push(...newParticipants);
  db.assignments.push(...newAssignments);
  writeLocalDb(db);

  return {
    event: {
      id: event.id,
      slug: event.slug,
      title: event.title,
      description: event.description,
      budget: event.budget,
      exchangeDate: event.exchangeDate,
      preventMutualPairs: event.preventMutualPairs,
      participantCount: credentials.length,
      createdAt: event.createdAt,
    },
    credentials,
  };
}

export async function authenticateParticipant(
  username: string,
  password: string
): Promise<{ participantId: string; eventId: string } | null> {
  const normalized = username.trim().toLowerCase();
  if (!normalized || !password) return null;

  if (getStorageMode() === "supabase") {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("participants")
      .select("id, event_id, password_hash")
      .ilike("username", normalized)
      .maybeSingle();

    if (error || !data) return null;
    if (!verifySecret(password.trim(), data.password_hash)) return null;
    return { participantId: data.id, eventId: data.event_id };
  }

  const db = readLocalDb();
  const participant = db.participants.find(
    (p) => p.username.toLowerCase() === normalized
  );
  if (!participant) return null;
  if (!verifySecret(password.trim(), participant.passwordHash)) return null;
  return { participantId: participant.id, eventId: participant.eventId };
}

export async function getParticipantMeView(
  participantId: string
): Promise<ParticipantMeView | null> {
  if (getStorageMode() === "supabase") {
    const sb = getSupabaseAdmin();

    const { data: me } = await sb
      .from("participants")
      .select("id, event_id, display_name, note, wishlist, username, has_revealed, revealed_at")
      .eq("id", participantId)
      .maybeSingle();

    if (!me) return null;

    const [{ data: event }, { data: assignment }] = await Promise.all([
      sb
        .from("events")
        .select("id, slug, title, description, budget, exchange_date")
        .eq("id", me.event_id)
        .single(),
      sb
        .from("assignments")
        .select("recipient_id")
        .eq("giver_id", me.id)
        .single(),
    ]);

    if (!event || !assignment) return null;

    const { data: recipient } = await sb
      .from("participants")
      .select("display_name, note, wishlist")
      .eq("id", assignment.recipient_id)
      .single();

    if (!recipient) return null;

    return {
      participant: {
        id: me.id,
        displayName: me.display_name,
        note: me.note,
        wishlist: me.wishlist,
        username: me.username,
        hasRevealed: me.has_revealed,
        revealedAt: me.revealed_at,
      },
      event: {
        id: event.id,
        slug: event.slug,
        title: event.title,
        description: event.description,
        budget: event.budget,
        exchangeDate: event.exchange_date,
      },
      recipient: {
        displayName: recipient.display_name,
        note: recipient.note,
        wishlist: recipient.wishlist,
      },
    };
  }

  const db = readLocalDb();
  const me = db.participants.find((p) => p.id === participantId);
  if (!me) return null;
  const event = db.events.find((e) => e.id === me.eventId);
  const assignment = db.assignments.find((a) => a.giverId === me.id);
  if (!event || !assignment) return null;
  const recipient = db.participants.find((p) => p.id === assignment.recipientId);
  if (!recipient) return null;

  return {
    participant: {
      id: me.id,
      displayName: me.displayName,
      note: me.note,
      wishlist: me.wishlist,
      username: me.username,
      hasRevealed: me.hasRevealed,
      revealedAt: me.revealedAt,
    },
    event: {
      id: event.id,
      slug: event.slug,
      title: event.title,
      description: event.description,
      budget: event.budget,
      exchangeDate: event.exchangeDate,
    },
    recipient: {
      displayName: recipient.displayName,
      note: recipient.note,
      wishlist: recipient.wishlist,
    },
  };
}

export async function markParticipantRevealed(participantId: string): Promise<void> {
  const now = new Date().toISOString();

  if (getStorageMode() === "supabase") {
    const sb = getSupabaseAdmin();
    await sb
      .from("participants")
      .update({ has_revealed: true, revealed_at: now })
      .eq("id", participantId)
      .eq("has_revealed", false);
    return;
  }

  const db = readLocalDb();
  const me = db.participants.find((p) => p.id === participantId);
  if (me && !me.hasRevealed) {
    me.hasRevealed = true;
    me.revealedAt = now;
    writeLocalDb(db);
  }
}

export async function updateParticipantWishlist(
  participantId: string,
  wishlist: string
): Promise<string> {
  const cleaned = wishlist.trim().slice(0, 400);

  if (getStorageMode() === "supabase") {
    const sb = getSupabaseAdmin();
    const { error } = await sb
      .from("participants")
      .update({ wishlist: cleaned })
      .eq("id", participantId);
    if (error) {
      throw new Error(`Failed to update wishlist: ${error.message}`);
    }
    return cleaned;
  }

  const db = readLocalDb();
  const me = db.participants.find((p) => p.id === participantId);
  if (!me) throw new Error("Participant not found.");
  me.wishlist = cleaned;
  writeLocalDb(db);
  return cleaned;
}

export async function authenticateAdmin(
  eventSlug: string,
  adminPin: string
): Promise<{ eventId: string; slug: string } | null> {
  const slug = eventSlug.trim().toLowerCase();
  if (!slug || !adminPin) return null;

  if (getStorageMode() === "supabase") {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("events")
      .select("id, slug, admin_code_hash")
      .eq("slug", slug)
      .maybeSingle();

    if (!data) return null;
    if (!verifySecret(adminPin.trim(), data.admin_code_hash)) return null;
    return { eventId: data.id, slug: data.slug };
  }

  const db = readLocalDb();
  const event = db.events.find((e) => e.slug.toLowerCase() === slug);
  if (!event) return null;
  if (!verifySecret(adminPin.trim(), event.adminCodeHash)) return null;
  return { eventId: event.id, slug: event.slug };
}

export async function getAdminEventSummary(
  eventId: string
): Promise<AdminEventSummary | null> {
  if (getStorageMode() === "supabase") {
    const sb = getSupabaseAdmin();
    const [{ data: event }, { data: participants }] = await Promise.all([
      sb
        .from("events")
        .select("id, slug, title, description, budget, exchange_date, prevent_mutual_pairs, created_at")
        .eq("id", eventId)
        .maybeSingle(),
      sb
        .from("participants")
        .select("id, display_name, note, username, has_revealed, revealed_at")
        .eq("event_id", eventId)
        .order("created_at", { ascending: true }),
    ]);

    if (!event) return null;
    const list = (participants ?? []).map(
      (p: {
        id: string;
        display_name: string;
        note: string;
        username: string;
        has_revealed: boolean;
        revealed_at: string | null;
      }) => ({
        id: p.id,
        displayName: p.display_name,
        note: p.note,
        username: p.username,
        hasRevealed: p.has_revealed,
        revealedAt: p.revealed_at,
      })
    );

    return {
      event: {
        id: event.id,
        slug: event.slug,
        title: event.title,
        description: event.description,
        budget: event.budget,
        exchangeDate: event.exchange_date,
        preventMutualPairs: event.prevent_mutual_pairs,
        createdAt: event.created_at,
      },
      stats: {
        totalParticipants: list.length,
        revealedCount: list.filter((p) => p.hasRevealed).length,
      },
      participants: list,
    };
  }

  const db = readLocalDb();
  const event = db.events.find((e) => e.id === eventId);
  if (!event) return null;
  const list = db.participants
    .filter((p) => p.eventId === eventId)
    .map((p) => ({
      id: p.id,
      displayName: p.displayName,
      note: p.note,
      username: p.username,
      hasRevealed: p.hasRevealed,
      revealedAt: p.revealedAt,
    }));

  return {
    event: {
      id: event.id,
      slug: event.slug,
      title: event.title,
      description: event.description,
      budget: event.budget,
      exchangeDate: event.exchangeDate,
      preventMutualPairs: event.preventMutualPairs,
      createdAt: event.createdAt,
    },
    stats: {
      totalParticipants: list.length,
      revealedCount: list.filter((p) => p.hasRevealed).length,
    },
    participants: list,
  };
}

export async function resetParticipantPassword(
  eventId: string,
  participantId: string
): Promise<{ displayName: string; username: string; password: string } | null> {
  const newPassword = generateFestivePassword();
  const newHash = hashSecret(newPassword);

  if (getStorageMode() === "supabase") {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("participants")
      .update({ password_hash: newHash })
      .eq("id", participantId)
      .eq("event_id", eventId)
      .select("display_name, username")
      .maybeSingle();

    if (error || !data) return null;
    return {
      displayName: data.display_name,
      username: data.username,
      password: newPassword,
    };
  }

  const db = readLocalDb();
  const target = db.participants.find(
    (p) => p.id === participantId && p.eventId === eventId
  );
  if (!target) return null;
  target.passwordHash = newHash;
  writeLocalDb(db);
  return {
    displayName: target.displayName,
    username: target.username,
    password: newPassword,
  };
}
