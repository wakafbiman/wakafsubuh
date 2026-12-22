-- ============================================================================
-- 0003_grant_permissions.sql
-- Grants standard Supabase API role privileges on public schema objects.
-- All tables remain strictly protected by Row Level Security (RLS) policies
-- defined in 0001_initial_schema.sql.
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Service role (backend server / webhooks / admin checks)
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all functions in schema public to service_role;

-- Authenticated role (RLS policies enforce admin_profiles membership)
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

-- Anon role (public read of catalog/content/views + public form inserts; RLS still applies)
grant select on
  public.programs,
  public.articles,
  public.annual_reports,
  public.public_recent_donations,
  public.public_wakaf_stats
to anon;

grant insert on
  public.wakaf_reminders,
  public.contact_messages
to anon;

grant usage, select on all sequences in schema public to anon;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Ensure future tables/sequences/functions inherit service_role & authenticated grants
alter default privileges in schema public
  grant all on tables to service_role;
alter default privileges in schema public
  grant all on sequences to service_role;
alter default privileges in schema public
  grant all on functions to service_role;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant usage, select on sequences to authenticated;
