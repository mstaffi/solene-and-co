-- Store the Etsy app keys in the shop connection row so they do not
-- have to be entered as Vercel environment variables.
-- Safe to run more than once, including when 003 was already applied.

alter table public.orders drop constraint if exists orders_provider_check;
alter table public.orders
  add constraint orders_provider_check check (provider in ('stripe', 'test', 'etsy'));

alter table public.orders add column if not exists etsy_receipt_id text;
create unique index if not exists orders_etsy_receipt_idx on public.orders (etsy_receipt_id);

create table if not exists public.etsy_auth (
  id integer primary key default 1 check (id = 1),
  shop_id text,
  refresh_token text,
  access_token text,
  access_expires_at timestamptz,
  keystring text,
  shared_secret text,
  listings text,
  updated_at timestamptz not null default now()
);

alter table public.etsy_auth add column if not exists keystring text;
alter table public.etsy_auth add column if not exists shared_secret text;
alter table public.etsy_auth add column if not exists listings text;
alter table public.etsy_auth alter column shop_id drop not null;
alter table public.etsy_auth alter column refresh_token drop not null;

alter table public.etsy_auth enable row level security;
grant select, insert, update, delete on public.etsy_auth to service_role;
