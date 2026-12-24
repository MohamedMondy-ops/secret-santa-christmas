# Secret Santa — سكرت سنتا 🎄🎁

A festive, privacy-first **Secret Santa Christmas Gift Exchange** web application built with **Next.js (App Router)**, **Supabase PostgreSQL**, and **Vercel**.

## Highlights

- **Sheet Import (`.xlsx`, `.xls`, `.csv`, Google Sheets, or Paste):** Upload any spreadsheet of participant names in Arabic or English, auto-detect columns (`Name`, `Department/Note`, `Wishlist`), preview & edit before launching.
- **Cryptographically Random Matching:** Uses Node's `crypto.randomInt` with Sattolo single-cycle or random derangement matching — guaranteeing nobody draws themselves and optionally preventing mutual `A ↔ B` pairs.
- **Per-Participant Accounts:** Generates an easy-to-type username and festive password for every participant (`scrypt`-hashed in PostgreSQL; plaintext is never stored).
- **100% Sealed Privacy:**
  - Participants log in with their own credentials and ONLY receive the name and wishlist of the person they are buying a gift for.
  - Nobody can ever see who is buying *them* a gift — not in the UI, not in API responses, and not even in the organizer's exported credentials sheet.
  - Row Level Security (RLS) denies all direct `anon`/`authenticated` Supabase table access; every query is mediated server-side with `HttpOnly` HMAC-signed session cookies.
- **Festive Christmas Experience:** Midnight evergreen & candlelit crimson parchment design, gentle snowfall canvas, twinkling fairy lights, interactive gold wax-seal envelope reveal with music-box chime, quick hide-name privacy button, and secret wishlist hints.
- **Spoiler-Free Organizer Tools:** Download `.xlsx` or UTF-8 `.csv` credentials sheets, copy ready-made Arabic/English WhatsApp invitations, track how many envelopes have been opened, and reset forgotten passwords without spoiling any pair.

## Setup with Supabase & Vercel

1. **Create a Supabase project** and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor.
2. **Configure Environment Variables** (see `.env.example`):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `APP_SECRET` (random 64-char hex string for HMAC session cookies)
3. **Deploy to Vercel** and attach the environment variables above.

## Local Development

```bash
npm install
npm run dev
```

When Supabase environment variables are not set locally, the app runs in local preview mode (`.data/secret-santa-local.json`) so you can test every flow immediately.
