import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPanel } from "@/components/account/AuthPanel";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { getCurrentUser } from "@/lib/auth";
import { etsyStorageReady } from "@/lib/etsy";
import { EtsySetupForm } from "./setup-form";

export const metadata: Metadata = { title: "Connect Etsy · Solène Digital Studio" };

const CALLBACK = "https://solene-and-co.vercel.app/access/etsy/callback";

const SQL = `alter table public.orders drop constraint if exists orders_provider_check;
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
grant select, insert, update, delete on public.etsy_auth to service_role;`;

export default function EtsySetupPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-xl px-4 py-12 sm:px-5">
        <Suspense fallback={<p className="font-serif text-lg text-stone">Opening the shop connection…</p>}>
          <SetupFlow />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function SetupFlow() {
  const user = await getCurrentUser();
  const ready = user ? await etsyStorageReady() : false;

  return (
    <>
      <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Etsy</p>
      <h1 className="mt-4 font-display text-4xl">Connect your shop</h1>
      <ol className="mt-6 space-y-4 font-serif text-lg text-stone">
        <li>
          1. While signed into the shop, open{" "}
          <a className="underline underline-offset-4" href="https://www.etsy.com/developers/register-seller-app">
            Create a seller app
          </a>
          . Name it Solène Digital Studio. If Etsy says you already have an app, use that one.
        </li>
        <li>
          2. Add this callback URL exactly, with no extra slash. On the app, use Callback URLs or the three dots and
          Edit callback URLs.
          <code className="mt-2 block break-all border border-line bg-ivory px-3 py-2 font-sans text-xs text-charcoal">
            {CALLBACK}
          </code>
        </li>
        <li>
          3. Open{" "}
          <a className="underline underline-offset-4" href="https://www.etsy.com/developers/your-apps">
            Your Apps
          </a>
          , click the app, and copy Keystring. Click the eye beside Shared secret and copy that too. Paste both below.
          Leave them off this chat.
        </li>
      </ol>
      <div className="mt-8">
        {user ? (
          ready ? (
            <EtsySetupForm sql={SQL} />
          ) : (
            <SqlStep />
          )
        ) : (
          <div>
            <h2 className="mb-6 text-center font-display text-3xl">Sign in to continue</h2>
            <AuthPanel next="/access/etsy/setup" />
          </div>
        )}
      </div>
    </>
  );
}

function SqlStep() {
  return (
    <div className="border border-line bg-ivory p-6">
      <h2 className="font-display text-3xl">One database step</h2>
      <p className="mt-3 font-serif text-lg text-stone">
        In the Supabase project this site uses, open SQL Editor, paste this, and run it. Then reload this page.
      </p>
      <textarea readOnly value={SQL} rows={14} className="mt-4 w-full border border-line bg-cream p-3 font-sans text-xs" />
    </div>
  );
}
