-- ============================================================
-- J&T / courier shipment support
-- Run this in the Supabase SQL Editor.
-- ============================================================

alter table public.orders
  add column if not exists payment_status text not null default 'pending',
  add column if not exists order_number text;

update public.orders
set order_number = upper(left(replace(id::text, '-', ''), 12))
where order_number is null;

create unique index if not exists orders_order_number_key
  on public.orders(order_number);

create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  courier text not null default 'J&T Express',
  provider text not null default 'jnt',
  provider_order_id text,
  tracking_number text,
  waybill_number text,
  label_url text,
  label_format text,
  shipping_status text not null default 'pending',
  estimated_delivery date,
  raw_create_response jsonb,
  raw_track_response jsonb,
  last_error text,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shipments_one_active_per_order_provider
    unique (order_id, provider)
);

create table if not exists public.shipment_events (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  status text not null,
  description text,
  location text,
  happened_at timestamptz,
  raw_event jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.shipment_api_logs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  shipment_id uuid references public.shipments(id) on delete set null,
  action text not null,
  provider text not null default 'jnt',
  request_payload jsonb,
  response_payload jsonb,
  status_code integer,
  error_message text,
  created_at timestamptz not null default now()
);

alter table public.shipments enable row level security;
alter table public.shipment_events enable row level security;
alter table public.shipment_api_logs enable row level security;

drop policy if exists "Admins can read shipments" on public.shipments;
create policy "Admins can read shipments"
  on public.shipments for select
  using (public.is_admin());

drop policy if exists "Users can read their shipments" on public.shipments;
create policy "Users can read their shipments"
  on public.shipments for select
  using (
    exists (
      select 1 from public.orders
      where orders.id = shipments.order_id
        and orders.user_id = auth.uid()
    )
  );

drop policy if exists "Admins can read shipment events" on public.shipment_events;
create policy "Admins can read shipment events"
  on public.shipment_events for select
  using (public.is_admin());

drop policy if exists "Users can read their shipment events" on public.shipment_events;
create policy "Users can read their shipment events"
  on public.shipment_events for select
  using (
    exists (
      select 1
      from public.shipments
      join public.orders on orders.id = shipments.order_id
      where shipments.id = shipment_events.shipment_id
        and orders.user_id = auth.uid()
    )
  );

drop policy if exists "Admins can read shipment api logs" on public.shipment_api_logs;
create policy "Admins can read shipment api logs"
  on public.shipment_api_logs for select
  using (public.is_admin());

alter publication supabase_realtime add table public.shipments;
alter publication supabase_realtime add table public.shipment_events;
