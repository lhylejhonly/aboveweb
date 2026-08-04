-- Run this in Supabase SQL Editor

-- Add new columns to orders
alter table public.orders
  add column if not exists payment_method text not null default 'cod',
  add column if not exists tracking_number text,
  add column if not exists courier text,
  add column if not exists estimated_delivery date,
  add column if not exists notes text,
  add column if not exists phone text;

-- Admin policies for orders (read/update)
create policy if not exists "Admins can read all orders"
  on public.orders for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

create policy if not exists "Admins can update orders"
  on public.orders for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

create policy if not exists "Admins can read all order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

-- Enable realtime for orders table
alter publication supabase_realtime add table public.orders;
