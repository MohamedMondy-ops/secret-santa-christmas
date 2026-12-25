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
  pinnedByIndex?: Record<number, number>;
  participants: Array<{
    displayName: string;
    note?: string;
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
  assignments: Array<{ giverId: string; recipientId: string }>;
}

export interface ParticipantMeView {
  participant: {
    id: string;
    displayName: string;
    note: string;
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
  assignments: Array<{
    giverId: string;
    recipientId: string;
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
  const pinnedByIndex = input.pinnedByIndex ?? {};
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
      pinnedByIndex,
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
    pinnedByIndex,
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
  pinnedByIndex: Record<number, number>;
  participants: Array<{ displayName: string; note: string }>;
}): Promise<CreateEventResult> {
  const sb = getSupabaseAdmin();

  const { data: existingUsers } = await sb.from("participants").select("username");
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
          wishlist: "",
          username: s.username,
          password_hash: s.passwordHash,
          has_revealed: false,
        }))
      )
      .select("id, username, display_name, note");

    if (partErr || !insertedParticipants || insertedParticipants.length !== staged.length) {
      throw new Error(`Failed to insert participants: ${partErr?.message || "Mismatch"}`);
    }

    // Preserve staged order so pinnedByIndex aligns with inserted IDs
    const byUsernameRow = new Map<
      string,
      { id: string; username: string; display_name: string; note: string }
    >(insertedParticipants.map((r: { id: string; username: string; display_name: string; note: string }) => [r.username, r]));
    const orderedInserted = staged.map((s) => byUsernameRow.get(s.username)!);

    const pairs = createSecretSantaMatching(
      orderedInserted.map((p) => ({ id: p.id })),
      {
        preventMutualPairs: params.preventMutualPairs,
        pinnedByIndex: params.pinnedByIndex,
      }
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
    const credentials: GeneratedCredential[] = orderedInserted.map((row) => ({
      id: row.id,
      displayName: row.display_name,
      note: row.note,
      username: row.username,
      password: byUsername.get(row.username)?.plainPassword || "",
    }));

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
      assignments: pairs.map((p) => ({
        giverId: p.giver.id,
        recipientId: p.recipient.id,
      })),
    };
  } catch (err) {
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
  pinnedByIndex: Record<number, number>;
  participants: Array<{ displayName: string; note: string }>;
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
      wishlist: "",
      username,
      passwordHash: hashSecret(plainPassword),
      hasRevealed: false,
      revealedAt: null,
      createdAt: now,
    };
  });

  const pairs = createSecretSantaMatching(newParticipants, {
    preventMutualPairs: params.preventMutualPairs,
    pinnedByIndex: params.pinnedByIndex,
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
    assignments: newAssignments.map((a) => ({
      giverId: a.giverId,
      recipientId: a.recipientId,
    })),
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
      .select("id, event_id, display_name, note, username, has_revealed, revealed_at")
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
      .select("display_name, note")
      .eq("id", assignment.recipient_id)
      .single();

    if (!recipient) return null;

    return {
      participant: {
        id: me.id,
        displayName: me.display_name,
        note: me.note,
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
    const [{ data: event }, { data: participants }, { data: assignments }] =
      await Promise.all([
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
        sb
          .from("assignments")
          .select("giver_id, recipient_id")
          .eq("event_id", eventId),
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
      assignments: (assignments ?? []).map(
        (a: { giver_id: string; recipient_id: string }) => ({
          giverId: a.giver_id,
          recipientId: a.recipient_id,
        })
      ),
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

  const eventAssignments = db.assignments
    .filter((a) => a.eventId === eventId)
    .map((a) => ({ giverId: a.giverId, recipientId: a.recipientId }));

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
    assignments: eventAssignments,
  };
}

export async function updateEventAssignments(
  eventId: string,
  pairs: Array<{ giverId: string; recipientId: string }>
): Promise<Array<{ giverId: string; recipientId: string }>> {
  const summary = await getAdminEventSummary(eventId);
  if (!summary) throw new Error("Event not found.");

  const validIds = new Set(summary.participants.map((p) => p.id));
  if (pairs.length !== validIds.size) {
    throw new Error("All participants must be included in the pairing update.");
  }

  const seenGivers = new Set<string>();
  const seenRecipients = new Set<string>();

  for (const pair of pairs) {
    if (!validIds.has(pair.giverId) || !validIds.has(pair.recipientId)) {
      throw new Error("Invalid participant ID in pairing.");
    }
    if (pair.giverId === pair.recipientId) {
      throw new Error("A participant cannot be paired with themselves.");
    }
    if (seenGivers.has(pair.giverId) || seenRecipients.has(pair.recipientId)) {
      throw new Error("Duplicate giver or recipient detected.");
    }
    seenGivers.add(pair.giverId);
    seenRecipients.add(pair.recipientId);
  }

  if (getStorageMode() === "supabase") {
    const sb = getSupabaseAdmin();
    await sb.from("assignments").delete().eq("event_id", eventId);
    const { error } = await sb.from("assignments").insert(
      pairs.map((p) => ({
        event_id: eventId,
        giver_id: p.giverId,
        recipient_id: p.recipientId,
      }))
    );
    if (error) {
      throw new Error(`Failed to update assignments: ${error.message}`);
    }
    return pairs;
  }

  const db = readLocalDb();
  const now = new Date().toISOString();
  db.assignments = db.assignments.filter((a) => a.eventId !== eventId);
  db.assignments.push(
    ...pairs.map((p) => ({
      id: crypto.randomUUID(),
      eventId,
      giverId: p.giverId,
      recipientId: p.recipientId,
      createdAt: now,
    }))
  );
  writeLocalDb(db);
  return pairs;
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
