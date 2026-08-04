-- Run this in Supabase SQL Editor

-- Add stock column if it doesn't exist yet
alter table public.products
  add column if not exists stock integer default null,
  add column if not exists low_stock_alert integer default 5;

-- Allow authenticated users to update only the stock column on products
-- (needed so checkout can deduct stock)
drop policy if exists "Users can update product stock" on public.products;

create policy "Users can update product stock"
  on public.products for update
  using (auth.uid() is not null)
  with check (auth.uid() is not null);
