# Wakaf Subuh (`wakafsubuh.com`) — Next.js Rebuild Framework

Starter framework for rebuilding **Wakaf Subuh (Nazhir Wakaf BIMAN Foundation)** with **Next.js (App Router) + TypeScript + Tailwind CSS + Supabase (PostgreSQL) + Midtrans Snap**.

## Security & Architecture Highlights
- **Zero PII Leakage:** Public views (`public_recent_donations`, `public_wakaf_stats`) and `GET /api/donations` never expose donor emails, phone numbers, or raw order IDs. Full rows in `donations` are protected by PostgreSQL Row Level Security (RLS).
- **Verified Midtrans Webhooks:** `POST /api/webhooks/midtrans` verifies Midtrans SHA-512 signatures using `crypto.timingSafeEqual`, updates program totals via PostgreSQL triggers, and dispatches Email & WhatsApp receipts idempotently.
- **SEO & Legacy Redirects:** Proper Indonesian `<html lang="id">`, dynamic `robots.ts` (`index: true`), `sitemap.ts`, Open Graph metadata, JSON-LD `NGO` schema, and 301 redirects from old WordPress URLs in `next.config.ts`.
- **Wakaf Subuh Reminder Engine:** `POST /api/reminders` + `GET /api/cron/wakaf-subuh` dispatches daily/weekly/monthly Fajr reminders with 1-click pre-filled donation links.

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Run the database migration in Supabase SQL Editor:
   - `supabase/migrations/0001_initial_schema.sql`
4. Start the development server:
   ```bash
   npm run dev
   ```
