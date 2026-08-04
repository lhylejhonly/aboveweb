-- ============================================================
-- Run this ENTIRE script in Supabase SQL Editor
-- It fixes: admin order policies + realtime + new columns
-- ============================================================

-- 1. Add new columns (safe to run multiple times)
alter table public.orders
  add column if not exists payment_method    text not null default 'cod',
  add column if not exists tracking_number   text,
  add column if not exists courier           text,
  add column if not exists estimated_delivery date,
  add column if not exists notes             text,
  add column if not exists phone             text;

-- 2. Drop old policies if they exist (so we can recreate cleanly)
drop policy if exists "Admins can read all orders"      on public.orders;
drop policy if exists "Admins can update orders"        on public.orders;
drop policy if exists "Admins can read all order items" on public.order_items;

-- 3. Recreate admin policies with correct syntax
create policy "Admins can read all orders"
  on public.orders for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

create policy "Admins can update orders"
  on public.orders for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

create policy "Admins can read all order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

-- 4. Enable realtime (safe to run multiple times)
alter publication supabase_realtime add table public.orders;

-- 5. Verify everything worked - you should see the policies listed
select policyname, cmd, qual
from pg_policies
where tablename = 'orders'
order by policyname;
