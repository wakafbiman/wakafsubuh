-- ============================================================================
-- Promote an existing Supabase Auth user to superadmin.
--
-- Steps:
--   1. Supabase Dashboard → Authentication → Users → "Add user" → "Create new user"
--      (enter email + password, tick "Auto Confirm User").
--   2. Replace the email and full name below, then run this in the SQL Editor.
--   3. Log in at /admin/login with that email + password.
-- ============================================================================
insert into public.admin_profiles (id, full_name, role)
select id, 'Admin Wakaf Subuh', 'superadmin'
from auth.users
where email = 'admin@wakafsubuh.com'
on conflict (id) do update
  set role = 'superadmin',
      full_name = excluded.full_name;

-- Verify
select p.id, u.email, p.full_name, p.role
from public.admin_profiles p
join auth.users u on u.id = p.id;
