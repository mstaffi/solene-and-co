-- Solène Digital Studio platform upgrade: guest lists, dietary notes, payment states.
-- Run once in the Supabase SQL editor on projects created from the original schema.

alter table public.rsvps add column if not exists dietary text not null default '';
alter table public.rsvps alter column meal drop not null;
alter table public.rsvps alter column meal drop default;

alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders
  add constraint orders_status_check check (status in ('pending', 'paid', 'failed', 'expired'));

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

alter table public.guests enable row level security;
grant select, insert, update, delete on public.guests to service_role;
