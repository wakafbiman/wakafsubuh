-- ============================================================================
-- 0004_receipt_settings.sql
-- Editable Email & WhatsApp (Fonnte / Mekari Qontak / Custom) Waqf Receipt
-- Design & Templates managed by Superadmin + per-channel delivery timestamps.
-- ============================================================================

create table if not exists public.receipt_settings (
  id text primary key default 'default' check (id = 'default'),

  -- Email receipt design & content
  email_enabled boolean not null default true,
  email_subject text not null default 'Bukti Wakaf {{amount}} — {{program_title}} ({{order_id}})',
  email_header_title text not null default 'Bukti Penerimaan Wakaf',
  email_header_subtitle text not null default 'Nazhir Wakaf Yayasan BIMAN',
  email_logo_url text,
  email_primary_color text not null default '#0B2E33',
  email_accent_color text not null default '#D9822B',
  email_greeting text not null default 'Jazakallahu Khairan, {{donor_name}}',
  email_body_intro text not null default 'Alhamdulillah, wakaf Anda telah kami terima dengan amanah melalui {{org_name}}. Berikut adalah ringkasan bukti transaksi wakaf Anda:',
  email_closing_doa text not null default 'Semoga Allah SWT membalas kebaikan Anda, melapangkan rezeki, dan menjadikan wakaf ini sebagai pahala jariyah yang terus mengalir.',
  email_footer_note text not null default 'Yayasan BIMAN (Nazhir Wakaf Terdaftar BWI) • Jl. Margonda Raya, Depok, Jawa Barat',
  email_cta_label text not null default 'Lihat Bukti Wakaf & Aktifkan Pengingat Subuh',
  email_show_prayer boolean not null default true,

  -- WhatsApp receipt template & provider config (Fonnte / Mekari Qontak / Custom)
  wa_enabled boolean not null default false,
  wa_provider text not null default 'fonnte' check (wa_provider in ('fonnte', 'qontak', 'custom')),
  wa_message_template text not null default E'Assalamu''alaikum {{donor_name}},\n\nJazakallahu khairan. Wakaf Anda telah kami terima dengan amanah:\n• Program: {{program_title}}\n• Nominal: {{amount}}\n• ID Transaksi: {{order_id}}\n• Waktu: {{paid_at}}\n\nBukti transaksi digital:\n{{receipt_url}}\n\nSemoga menjadi pahala jariyah yang terus mengalir.\n— Nazhir Wakaf BIMAN Foundation',
  wa_qontak_template_id text,
  wa_qontak_channel_id text,

  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

insert into public.receipt_settings (id)
values ('default')
on conflict (id) do nothing;

alter table public.receipt_settings enable row level security;

create policy "Admins can view receipt_settings"
  on public.receipt_settings for select
  using (public.is_admin());

create policy "Superadmins can update receipt_settings"
  on public.receipt_settings for update
  using (
    exists (
      select 1 from public.admin_profiles
      where id = auth.uid() and role = 'superadmin'
    )
  );

-- Track per-channel delivery timestamps on donations
alter table public.donations
  add column if not exists receipt_email_sent_at timestamptz,
  add column if not exists receipt_wa_sent_at timestamptz;

-- Explicit grants (required on Supabase Postgres 15+)
grant select, insert, update, delete on public.receipt_settings to service_role;
grant select, update on public.receipt_settings to authenticated;
