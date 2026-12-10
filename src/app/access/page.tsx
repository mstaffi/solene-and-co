import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPanel } from "@/components/account/AuthPanel";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { getCurrentUser } from "@/lib/auth";
import { getTemplate } from "@/lib/templates";
import { ClaimForm } from "./claim-form";

export const metadata: Metadata = {
  title: "Open your Etsy invitation · Solène Digital Studio",
  description: "Enter the order number from your Etsy receipt to open the invitation you already paid for.",
};

export default function AccessPage({
  searchParams,
}: {
  searchParams: Promise<{ design?: string }>;
}) {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-5">
        <Suspense fallback={<p className="font-serif text-lg text-stone">Opening your invitation…</p>}>
          <AccessFlow searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function AccessFlow({ searchParams }: { searchParams: Promise<{ design?: string }> }) {
  const query = await searchParams;
  const design = typeof query.design === "string" ? query.design : "royal-coquette";
  const template = getTemplate(design) ?? getTemplate("royal-coquette");
  const user = await getCurrentUser();
  const next = `/access?design=${template?.id ?? "royal-coquette"}`;

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Purchased on Etsy</p>
          <h1 className="mt-4 font-display text-4xl sm:text-5xl">Open your invitation</h1>
          <p className="mt-4 font-serif text-xl text-stone">
            You already paid on Etsy{template ? ` for ${template.name}` : ""}. Enter the order number from your Etsy
            receipt email and we’ll open it on your account. You won’t be asked to pay again.
          </p>
          {template && (
            <div className="mt-8 grid grid-cols-[120px_1fr] items-center gap-5 border border-line bg-ivory p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={template.cover} alt="" className="aspect-[3/4] w-full object-cover" />
              <div>
                <p className="font-display text-2xl">{template.name}</p>
                <p className="mt-1 font-serif text-stone">{template.description}</p>
              </div>
            </div>
          )}
          <ol className="mt-8 space-y-3 font-serif text-lg text-stone">
            <li>1. Find the order number in the email from Etsy.</li>
            <li>2. Sign in, or create an account with any email.</li>
            <li>3. Edit the names, photos, and party details, then publish from your dashboard.</li>
          </ol>
        </div>
        {user ? (
          <ClaimForm />
        ) : (
          <div>
            <h2 className="mb-6 text-center font-display text-3xl">Sign in to continue</h2>
            <AuthPanel next={next} />
          </div>
        )}
    </div>
  );
}
