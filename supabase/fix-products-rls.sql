-- Run this in Supabase SQL Editor to fix admin product edit/update.
-- This keeps product writes restricted to admins. Checkout stock deduction
-- should use a server-side RPC or Edge Function, not a broad client UPDATE policy.

alter table public.products enable row level security;

-- Ensure every admin product field used by the dashboard exists.
alter table public.products
  add column if not exists description text,
  add column if not exists collection text,
  add column if not exists tags text[] not null default '{}',
  add column if not exists sku text,
  add column if not exists barcode text,
  add column if not exists sale_price numeric(10,2),
  add column if not exists cost_price numeric(10,2),
  add column if not exists stock integer default 0,
  add column if not exists low_stock_alert integer not null default 5,
  add column if not exists warehouse_location text,
  add column if not exists images text[] not null default '{}',
  add column if not exists featured_image integer not null default 0,
  add column if not exists meta_title text,
  add column if not exists meta_description text,
  add column if not exists slug text,
  add column if not exists status text not null default 'published',
  add column if not exists is_featured boolean not null default false;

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

drop policy if exists "Admins can read all products" on public.products;
drop policy if exists "Admins can create products" on public.products;
drop policy if exists "Admins can update products" on public.products;
drop policy if exists "Admins can delete products" on public.products;
drop policy if exists "Users can update product stock" on public.products;
drop policy if exists "Authenticated users can update stock" on public.products;

create policy "Admins can read all products"
  on public.products for select
  using (public.is_admin());

create policy "Admins can create products"
  on public.products for insert
  with check (public.is_admin());

create policy "Admins can update products"
  on public.products for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete products"
  on public.products for delete
  using (public.is_admin());
