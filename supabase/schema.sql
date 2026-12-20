-- Solène Digital Studio production schema (Supabase)
-- Run once in the Supabase SQL editor.
--
-- Every table has row level security enabled and no policies, so the public
-- (anon) and authenticated API keys can read or write nothing. All access goes
-- through the Next.js server with the service role key, which checks ownership
-- before returning any invitation, order, or guest reply.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text not null,
  salt text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  token_hash text primary key,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists sessions_profile_idx on public.sessions (profile_id);

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  template_id text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  plan text check (plan in ('essential', 'signature', 'bespoke')),
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create index if not exists invitations_profile_idx on public.invitations (profile_id);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  plan text not null check (plan in ('essential', 'signature', 'bespoke')),
  amount_cents integer not null,
  currency text not null default 'cad',
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'expired')),
  provider text not null check (provider in ('stripe', 'test', 'etsy')),
  stripe_session_id text unique,
  etsy_receipt_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists orders_profile_idx on public.orders (profile_id);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  guest_name text not null,
  attending text not null check (attending in ('yes', 'no', 'maybe')),
  guests_count integer not null default 1 check (guests_count between 0 and 20),
  meal text,
  dietary text not null default '',
  message text not null default '',
  email text not null default '',
  wants_reminder boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists rsvps_invitation_idx on public.rsvps (invitation_id);

create table if not exists public.reminder_sends (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  email text not null,
  kind text not null check (kind in ('week', 'day')),
  sent_at timestamptz not null default now(),
  unique (invitation_id, email, kind)
);
create index if not exists reminder_sends_invitation_idx on public.reminder_sends (invitation_id);

create table if not exists public.reminder_opt_outs (
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now(),
  primary key (invitation_id, email)
);

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  email text not null default '',
  party_size integer not null default 1 check (party_size between 1 and 10),
  created_at timestamptz not null default now()
);
create index if not exists guests_invitation_idx on public.guests (invitation_id);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null unique,
  content_type text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.sessions enable row level security;
alter table public.invitations enable row level security;
alter table public.orders enable row level security;
alter table public.rsvps enable row level security;
alter table public.media enable row level security;
alter table public.guests enable row level security;
alter table public.reminder_sends enable row level security;
alter table public.reminder_opt_outs enable row level security;

-- One row: the shop's Etsy API tokens, written when the shop connects.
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
alter table public.etsy_auth enable row level security;

-- Only the server's secret key (service_role) gets table access. The
-- publishable key's roles (anon, authenticated) are deliberately not granted.
grant usage on schema public to service_role;
grant select, insert, update, delete
  on public.profiles, public.sessions, public.invitations, public.orders, public.rsvps, public.media, public.guests, public.etsy_auth, public.reminder_sends, public.reminder_opt_outs
  to service_role;

-- Private bucket: photos are served through /media/{file} on the site.
insert into storage.buckets (id, name, public)
values ('media', 'media', false)
on conflict (id) do nothing;
