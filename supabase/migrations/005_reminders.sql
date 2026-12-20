-- Guest reminder emails: RSVP opt-in, send log, and unsubscribe list.
-- Run in the Supabase SQL editor before reminders can be saved or sent.

alter table public.rsvps add column if not exists email text not null default '';
alter table public.rsvps add column if not exists wants_reminder boolean not null default false;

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

alter table public.reminder_sends enable row level security;
alter table public.reminder_opt_outs enable row level security;

grant select, insert, update, delete on public.reminder_sends, public.reminder_opt_outs to service_role;
