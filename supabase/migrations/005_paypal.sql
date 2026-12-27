-- Let a PayPal checkout unlock an invitation.
-- Run once in the Supabase SQL editor on projects created before this change.

alter table public.orders drop constraint if exists orders_provider_check;
alter table public.orders
  add constraint orders_provider_check check (provider in ('stripe', 'paypal', 'test', 'etsy'));
