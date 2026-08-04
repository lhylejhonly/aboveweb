-- Fixed migration to avoid RLS infinite recursion.
-- Approach:
-- 1) Add/replace security-definer helper `public.is_admin()`.
-- 2) Policies for orders/order_items/profiles use `public.is_admin()` instead of directly querying profiles.
-- 3) Add missing product columns (including `barcode`).

-- 1) Ensure admin helper exists (uses security definer + fixed search_path)
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles    
    where profiles.id = auth.uid()
      and profiles.role = 'admin'
  );
$$;

-- 2) Ensure product columns exist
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

-- 3) Recreate admin policies safely (no direct subquery recursion)

drop policy if exists "Admins can read all orders" on public.orders;
create policy "Admins can read all orders"
  on public.orders for select
  using (public.is_admin());

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can read all order items" on public.order_items;
create policy "Admins can read all order items"
  on public.order_items for select
  using (public.is_admin());

drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles"
  on public.profiles for select
  using (public.is_admin());

