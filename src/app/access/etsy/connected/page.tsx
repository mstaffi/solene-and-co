import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";

export const metadata: Metadata = { title: "Etsy shop connected · Solène Digital Studio" };

export default function EtsyConnectedPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-xl px-4 py-16 text-center sm:px-5">
        <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Etsy</p>
        <h1 className="mt-4 font-display text-4xl">The shop is connected</h1>
        <p className="mt-4 font-serif text-xl text-stone">
          Paid orders for the listings in ETSY_LISTINGS can now open an invitation. Buyers enter their order number at
          the access page. They are not sent to checkout.
        </p>
        <Link href="/access" className="mt-8 inline-block font-sans text-[11px] uppercase tracking-[0.22em] underline underline-offset-4">
          Open the buyer page
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
