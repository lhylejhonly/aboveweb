-- Fixed version of migrate-admin.sql
-- Why: Postgres does NOT support `create policy if not exists`.
-- This file uses `drop policy if exists` then recreates the policies.

-- Add new product columns for the admin dashboard
alter table public.products
  add column if not exists description text,
  add column if not exists collection text,
  add column if not exists tags text[] not null default '{}',
  add column if not exists sku text,
  add column if not exists barcode text,
  add column if not exists sale_price numeric(10,2),
  add column if not exists cost_price numeric(10,2),
  add column if not exists stock integer default null,
  add column if not exists low_stock_alert integer not null default 5,
  add column if not exists warehouse_location text,
  add column if not exists images text[] not null default '{}',
  add column if not exists featured_image integer not null default 0,
  add column if not exists meta_title text,
  add column if not exists meta_description text,
  add column if not exists slug text,
  add column if not exists status text not null default 'published',
  add column if not exists is_featured boolean not null default false;

-- Add admin policies for orders so the admin can manage them

drop policy if exists "Admins can read all orders" on public.orders;
create policy "Admins can read all orders"
  on public.orders for select
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  )
  with check (
    exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

drop policy if exists "Admins can read all order items" on public.order_items;
create policy "Admins can read all order items"
  on public.order_items for select
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles"
  on public.profiles for select
  using (
    exists (
      select 1
      from public.profiles p2
      where p2.id = auth.uid()
        and p2.role = 'admin'
    )
  );

