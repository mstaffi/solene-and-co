-- Private invitation links: each guest receives a code that opens the invitation and allows one reply.
-- Run once in the Supabase SQL editor on projects created before this change.

alter table public.guests add column if not exists invite_code text;

update public.guests
set invite_code = replace(gen_random_uuid()::text, '-', '')
where invite_code is null or invite_code = '';

alter table public.guests alter column invite_code set not null;

create unique index if not exists guests_invite_code_idx on public.guests (invite_code);
