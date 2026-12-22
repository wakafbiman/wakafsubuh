-- ============================================================================
-- Wakaf Subuh — Storage Buckets & Admin Bootstrap Helpers
-- Run this in Supabase SQL Editor right after 0001_initial_schema.sql
-- ============================================================================

-- 1. Create public buckets for Annual Report PDFs and Article/Program Media
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('reports', 'reports', true, 26214400, array['application/pdf']),
  ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- 2. Storage RLS Policies: Public read, Admin-only write/update/delete
drop policy if exists "Public can read reports and media" on storage.objects;
create policy "Public can read reports and media"
  on storage.objects for select
  using (bucket_id in ('reports', 'media'));

drop policy if exists "Admins can upload reports and media" on storage.objects;
create policy "Admins can upload reports and media"
  on storage.objects for insert
  with check (
    bucket_id in ('reports', 'media')
    and public.is_admin()
  );

drop policy if exists "Admins can update reports and media" on storage.objects;
create policy "Admins can update reports and media"
  on storage.objects for update
  using (bucket_id in ('reports', 'media') and public.is_admin());

drop policy if exists "Admins can delete reports and media" on storage.objects;
create policy "Admins can delete reports and media"
  on storage.objects for delete
  using (bucket_id in ('reports', 'media') and public.is_admin());

-- ============================================================================
-- 3. Promote Your First Admin User (Run AFTER creating a user in Supabase Auth)
-- Replace the email below with your real admin email, then run:
--
-- insert into public.admin_profiles (id, full_name, role)
-- select id, 'Admin BIMAN Foundation', 'superadmin'
-- from auth.users
-- where email = 'admin@wakafsubuh.com'
-- on conflict (id) do update set role = 'superadmin';
-- ============================================================================
