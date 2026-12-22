# Wakaf Subuh Rebuild — Project Handoff

Previous conversation reference: `888db539-e475-4595-8c04-c94bcbff37b3`

## Current Completed State
- **Phase 1 — Framework & Architecture:** Next.js (App Router) + TypeScript + Tailwind CSS v4 + Supabase (PostgreSQL + RLS) + Midtrans Snap.
- **Phase 2 — Workflow & Visual Identity ("Cahaya Fajar"):** Approved Subuh Deep Teal (`#0B2E33`) + Fajar Teal (`#0D6E6E`) + Sunrise Amber (`#D9822B`) + Warm Ivory (`#FAF9F6`) design system.
- **Phase 3 — Public Frontend:** Redesigned Beranda, instant `DonationForm` (Zod validation `>= Rp10.000`, Hamba Allah toggle, Ikrar note), filterable `ProgramCatalog`, `/program/[slug]`, `/wakaf/status/[orderId]` Thank-You & Receipt page, `/pengingat-subuh`, `/kabar`, `/laporan`, `/hubungi-kami`, `/kebijakan-privasi`, `/syarat-ketentuan`, dynamic `robots.ts` & `sitemap.ts`, and legacy WordPress 301 redirects in `next.config.ts`.
- **Phase 4 — Admin Dashboard & Auth:** Supabase Auth + `admin_profiles` RBAC (`src/middleware.ts`, `src/lib/admin-auth.ts`, `/admin/login`), `/admin` KPIs, `/admin/donasi` (status filters, PII toggle, UTF-8 CSV export), CRUD for `/admin/program`, `/admin/kabar` (with WhatsApp share preview), `/admin/laporan` (PDF upload to Supabase Storage `reports` bucket), `/admin/pengingat`, `/admin/pesan`.
- **Cron & Testing:** `vercel.json` configured for `04:30 WIB` daily `/api/cron/wakaf-subuh` + `scripts/test-midtrans-webhook.mjs` for signed SHA-512 Midtrans webhook E2E testing.

## Target Git & Deployment Accounts (Keep `forumzakat-oss` Untouched)
- **Target GitHub Repo:** `https://github.com/wakafbiman/wakafsubuh` (already set as `origin` remote)
- **Target Vercel Account:** `wakafbiman-8389` (via Antigravity Vercel MCP in `~/.gemini/config/mcp_config.json` — do **not** run global `vercel logout` because `forumzakat-oss` is used by another agent)

## Remaining Steps to Go Live
1. Push `main` to `https://github.com/wakafbiman/wakafsubuh` (as `wakafbiman` or after adding collaborator access).
2. Authorize Antigravity Vercel MCP as `wakafbiman-8389` and import `wakafbiman/wakafsubuh` on Vercel.
3. Run `supabase/migrations/0001_initial_schema.sql` and `0002_storage_and_helpers.sql` in Supabase SQL Editor, then create & promote the first `superadmin` user.
4. Add environment variables from `.env.example` to `.env.local` and Vercel, set Midtrans webhook URL to `/api/webhooks/midtrans`, and run `scripts/test-midtrans-webhook.mjs` for E2E verification.
