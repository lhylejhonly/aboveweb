-- Replace this email with your Supabase Auth user's email, then run in SQL Editor.
insert into public.profiles (id, role)
select id, 'admin'
from auth.users
where email = 'lylepelayo@gmail.com'
on conflict (id) do update
set role = 'admin',
    updated_at = now();
