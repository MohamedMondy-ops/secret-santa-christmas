-- Secret Santa Christmas Application - Supabase PostgreSQL Schema
-- Run this SQL in Supabase SQL Editor or via Supabase Management API.

create extension if not exists pgcrypto;

-- 1. Secret Santa Events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  budget text not null default '',
  exchange_date date,
  admin_code_hash text not null,
  prevent_mutual_pairs boolean not null default true,
  is_drawn boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Participants (credentials stored hashed; never plaintext)
create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  display_name text not null,
  note text not null default '',
  wishlist text not null default '',
  username text not null unique,
  password_hash text not null,
  has_revealed boolean not null default false,
  revealed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. Secret Assignments (strictly separated; no self-matching enforced at DB level)
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  giver_id uuid not null unique references public.participants(id) on delete cascade,
  recipient_id uuid not null unique references public.participants(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint assignments_no_self_match check (giver_id <> recipient_id)
);

-- Indexes for fast lookups
create index if not exists idx_events_slug on public.events (slug);
create index if not exists idx_participants_event_id on public.participants (event_id);
create unique index if not exists idx_participants_username_lower on public.participants (lower(username));
create index if not exists idx_assignments_event_id on public.assignments (event_id);
create index if not exists idx_assignments_giver_id on public.assignments (giver_id);

-- Strict Row Level Security:
-- Deny all direct browser/anon access. All reads/writes go exclusively through
-- authenticated Next.js server-side API routes using the service_role key.
alter table public.events enable row level security;
alter table public.participants enable row level security;
alter table public.assignments enable row level security;

revoke all on public.events from anon, authenticated;
revoke all on public.participants from anon, authenticated;
revoke all on public.assignments from anon, authenticated;
