-- ============================================================================
-- Wakaf Subuh (Nazhir Wakaf BIMAN Foundation) — Initial PostgreSQL Schema
-- Security by design:
--   * Strict Row Level Security (RLS) on every table
--   * Public visitors NEVER query `donations` directly (zero PII exposure)
--   * Public views project ONLY display_name, program, amount, and timestamps
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Admin Profiles (linked to Supabase Auth users)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'editor' check (role in ('superadmin', 'editor', 'finance')),
  created_at timestamptz not null default now()
);

alter table public.admin_profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_profiles where id = auth.uid()
  );
$$;

create policy "Admins can view admin_profiles"
  on public.admin_profiles for select
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. Programs (Wakaf Sosial & Wakaf Produktif + Progress & Impact Tracking)
-- ----------------------------------------------------------------------------
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (category in ('sosial', 'produktif')),
  summary text not null,
  description text not null default '',
  cover_image_url text,
  target_amount bigint not null default 0 check (target_amount >= 0),
  collected_amount bigint not null default 0 check (collected_amount >= 0),
  donor_count integer not null default 0 check (donor_count >= 0),
  impact_metrics jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.programs enable row level security;

create policy "Public can read active programs"
  on public.programs for select
  using (is_active = true);

create policy "Admins can manage all programs"
  on public.programs for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. Donations (PII protected — NO direct public SELECT policy)
-- ----------------------------------------------------------------------------
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  order_id text not null unique,
  program_id uuid not null references public.programs(id) on delete restrict,
  donor_name text not null,
  donor_email text not null,
  donor_phone text not null,
  donor_prayer text,
  is_anonymous boolean not null default false,
  amount bigint not null check (amount >= 10000),
  status text not null default 'pending'
    check (status in ('pending', 'settlement', 'expire', 'cancel', 'deny', 'refund')),
  payment_type text,
  snap_token text,
  snap_redirect_url text,
  midtrans_transaction_id text,
  paid_at timestamptz,
  receipt_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_donations_status_paid on public.donations (status, paid_at desc);
create index if not exists idx_donations_program_id on public.donations (program_id);

alter table public.donations enable row level security;

-- Only authenticated admins (and service_role backend) can inspect full donation rows
create policy "Admins can manage donations"
  on public.donations for all
  using (public.is_admin())
  with check (public.is_admin());

-- Trigger: keep programs.collected_amount and donor_count accurate when a donation settles
create or replace function public.sync_program_totals_on_settlement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'UPDATE') then
    if old.status <> 'settlement' and new.status = 'settlement' then
      update public.programs
      set
        collected_amount = collected_amount + new.amount,
        donor_count = donor_count + 1,
        updated_at = now()
      where id = new.program_id;
    elsif old.status = 'settlement' and new.status in ('refund', 'cancel', 'deny') then
      update public.programs
      set
        collected_amount = greatest(0, collected_amount - old.amount),
        donor_count = greatest(0, donor_count - 1),
        updated_at = now()
      where id = old.program_id;
    end if;
  elsif (tg_op = 'INSERT' and new.status = 'settlement') then
    update public.programs
    set
      collected_amount = collected_amount + new.amount,
      donor_count = donor_count + 1,
      updated_at = now()
    where id = new.program_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sync_program_totals on public.donations;
create trigger trg_sync_program_totals
  after insert or update of status on public.donations
  for each row execute function public.sync_program_totals_on_settlement();

-- Safe Public View: ZERO PII (no email, no phone, no order_id)
create or replace view public.public_recent_donations as
select
  d.id,
  case
    when d.is_anonymous then 'Hamba Allah'
    else d.donor_name
  end as display_name,
  p.slug as program_slug,
  p.title as program_title,
  d.amount,
  d.donor_prayer,
  coalesce(d.paid_at, d.created_at) as paid_at
from public.donations d
join public.programs p on p.id = d.program_id
where d.status = 'settlement'
order by coalesce(d.paid_at, d.created_at) desc;

create or replace view public.public_wakaf_stats as
select
  coalesce(sum(amount), 0)::bigint as total_collected,
  count(*)::integer as total_donations
from public.donations
where status = 'settlement';

grant select on public.public_recent_donations to anon, authenticated;
grant select on public.public_wakaf_stats to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 4. Recurring Wakaf Subuh Reminders
-- ----------------------------------------------------------------------------
create table if not exists public.wakaf_reminders (
  id uuid primary key default gen_random_uuid(),
  donor_name text not null,
  email text,
  phone text,
  program_id uuid references public.programs(id) on delete set null,
  suggested_amount bigint not null default 25000 check (suggested_amount >= 10000),
  frequency text not null default 'daily' check (frequency in ('daily', 'weekly', 'monthly')),
  channel text not null default 'whatsapp' check (channel in ('whatsapp', 'email', 'both')),
  preferred_time_wib time not null default '04:30:00',
  unsubscribe_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  is_active boolean not null default true,
  last_sent_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.wakaf_reminders enable row level security;

create policy "Admins can manage wakaf reminders"
  on public.wakaf_reminders for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. Kabar Wakaf Terkini (Articles / Impact Stories)
-- ----------------------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content_md text not null,
  cover_image_url text,
  category text not null default 'Penyaluran',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.articles enable row level security;

create policy "Public can read published articles"
  on public.articles for select
  using (status = 'published');

create policy "Admins can manage articles"
  on public.articles for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. Annual Reports (Laporan Transparansi)
-- ----------------------------------------------------------------------------
create table if not exists public.annual_reports (
  id uuid primary key default gen_random_uuid(),
  report_year integer not null,
  title text not null,
  description text not null default '',
  pdf_url text not null,
  cover_image_url text,
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.annual_reports enable row level security;

create policy "Public can read published reports"
  on public.annual_reports for select
  using (is_published = true);

create policy "Admins can manage annual reports"
  on public.annual_reports for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. Contact Messages (/hubungi-kami)
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'replied')),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

create policy "Admins can manage contact messages"
  on public.contact_messages for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. Seed Initial Wakaf Programs
-- ----------------------------------------------------------------------------
insert into public.programs (slug, title, category, summary, target_amount, is_featured, sort_order)
values
  ('wakaf-produktif', 'Wakaf Produktif', 'produktif', 'Optimasi dana wakaf melalui pembiayaan dan pengembangan UMKM serta aset produktif berkelanjutan.', 500000000, true, 1),
  ('wakaf-air', 'Wakaf Air', 'sosial', 'Pengadaan sumur bor, pompa air, dan infrastruktur air bersih untuk desa dan wilayah kekeringan.', 150000000, true, 2),
  ('wakaf-energi', 'Wakaf Energi', 'sosial', 'Pembangunan pembangkit listrik tenaga surya (PLTS) untuk masjid, pesantren, dan fasilitas umat.', 200000000, true, 3),
  ('wakaf-pendidikan', 'Wakaf Pendidikan', 'sosial', 'Dukungan sarana edukasi, science kit, dan pengembangan fasilitas belajar generasi penerus.', 150000000, true, 4),
  ('wakaf-quran', 'Wakaf Quran', 'sosial', 'Pengadaan dan distribusi mushaf Al-Quran untuk santri tahfidz, mushola, dan pelosok negeri.', 100000000, false, 5),
  ('wakaf-masjid', 'Wakaf Masjid', 'sosial', 'Pembangunan, renovasi, dan penyediaan fasilitas ibadah yang nyaman bagi jamaah.', 250000000, true, 6)
on conflict (slug) do nothing;
