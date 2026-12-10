import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { etsyStatus } from "@/lib/etsy";
import { ListingForm } from "./listing-form";

export const metadata: Metadata = { title: "Etsy shop connected · Solène Digital Studio" };

export default function EtsyConnectedPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-xl px-4 py-16 text-center sm:px-5">
        <Suspense fallback={<p className="font-serif text-lg text-stone">Checking the shop…</p>}>
          <Connected />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Connected() {
  const status = await etsyStatus();

  return (
    <>
      <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Etsy</p>
      <h1 className="mt-4 font-display text-4xl">{status.connected ? "The shop is connected" : "The shop isn't connected yet"}</h1>
      {status.connected && status.products.length > 0 ? (
        <p className="mt-4 font-serif text-xl text-stone">
          Paid orders for Coquette Ribbon can now open an invitation. Buyers enter the order number from their Etsy
          receipt. They are not sent to checkout.
        </p>
      ) : status.connected ? (
        <>
          <p className="mt-4 font-serif text-xl text-stone">
            After the Coquette Ribbon listing is published, paste its URL here. The number in that URL is what ties a
            paid order to the invitation.
          </p>
          <ListingForm />
        </>
      ) : (
        <p className="mt-4 font-serif text-xl text-stone">
          Finish the connection from the setup page, while you are signed into the Etsy shop.
        </p>
      )}
      <div className="mt-8 flex flex-col items-center gap-4">
        <Link href="/access" className="font-sans text-[11px] uppercase tracking-[0.22em] underline underline-offset-4">
          Open the buyer page
        </Link>
        {!status.connected && (
          <Link href="/access/etsy/setup" className="font-sans text-[11px] uppercase tracking-[0.22em] underline underline-offset-4">
            Connect the shop
          </Link>
        )}
      </div>
    </>
  );
}
