import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { signOutAction } from "@/app/account/actions";
import { AuthPanel } from "@/components/account/AuthPanel";
import { SettingsForms } from "@/components/account/SettingsForms";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Account settings · Solène Digital Studio",
  robots: { index: false },
};

export default function SettingsPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-5">
        <Suspense fallback={<p className="font-serif text-lg text-stone">Loading your account…</p>}>
          <Settings />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Settings() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="mx-auto max-w-md">
        <h1 className="mb-8 text-center font-display text-4xl">Sign in</h1>
        <AuthPanel next="/dashboard/settings" defaultTab="signin" />
      </div>
    );
  }
  return (
    <div>
      <Link href="/dashboard" className="font-sans text-[10px] uppercase tracking-[0.2em] text-stone">← My invitations</Link>
      <h1 className="mb-8 mt-4 font-display text-5xl">Account settings</h1>
      <SettingsForms name={user.name} email={user.email} />
      <form action={signOutAction} className="mt-10">
        <button type="submit" className="font-sans text-[10px] uppercase tracking-[0.2em] text-stone underline underline-offset-4">
          Sign out
        </button>
      </form>
    </div>
  );
}
