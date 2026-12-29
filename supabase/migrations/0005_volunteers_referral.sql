-- ============================================================================
-- 0005_volunteers_referral.sql
-- Volunteer / Duta Wakaf referral system (200+ volunteers grouped by team,
-- e.g. team C101 -> WSC001-101..WSC010-101) with donation attribution.
-- ============================================================================

create table if not exists public.volunteers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  full_name text not null,
  team_name text not null,
  phone text,
  email text,
  target_amount bigint not null default 0 check (target_amount >= 0),
  is_active boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_volunteers_code on public.volunteers (code);
create index if not exists idx_volunteers_team on public.volunteers (team_name);
create index if not exists idx_volunteers_active on public.volunteers (is_active);

alter table public.volunteers enable row level security;

create policy "Admins can view volunteers"
  on public.volunteers for select
  using (public.is_admin());

create policy "Admins can manage volunteers"
  on public.volunteers for all
  using (public.is_admin());

-- Attach referral attribution columns to donations
alter table public.donations
  add column if not exists volunteer_id uuid references public.volunteers(id) on delete set null,
  add column if not exists referral_code text;

create index if not exists idx_donations_volunteer_id on public.donations (volunteer_id);
create index if not exists idx_donations_referral_code on public.donations (referral_code);

-- Explicit grants (required on Supabase Postgres 15+)
grant select, insert, update, delete on public.volunteers to service_role;
grant select, insert, update, delete on public.volunteers to authenticated;
