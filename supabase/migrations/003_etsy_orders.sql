-- Let an Etsy receipt unlock an invitation without a second payment.
-- Run once in the Supabase SQL editor on projects created before this change.

alter table public.orders drop constraint if exists orders_provider_check;
alter table public.orders
  add constraint orders_provider_check check (provider in ('stripe', 'test', 'etsy'));

alter table public.orders add column if not exists etsy_receipt_id text;
create unique index if not exists orders_etsy_receipt_idx on public.orders (etsy_receipt_id);

create table if not exists public.etsy_auth (
  id integer primary key default 1 check (id = 1),
  shop_id text not null,
  refresh_token text not null,
  access_token text,
  access_expires_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.etsy_auth enable row level security;
grant select, insert, update, delete on public.etsy_auth to service_role;
