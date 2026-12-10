import type { Metadata } from "next";
import { MomentsBrowser } from "@/components/storefront/MomentsBrowser";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { TEMPLATE_LIST } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Solène Moments: browse invitations by experience · Solène Digital Studio",
  description: "Choose the feeling first: grand entrances, romantic reveals, floral romance, playful celebrations and more.",
};

export default function MomentsPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-[10px] uppercase tracking-[0.4em] text-terracotta-deep">Solène Moments</p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] sm:text-6xl">
            Begin with the <em className="text-rose-deep">feeling</em>.
          </h1>
          <p className="mt-5 font-serif text-xl text-stone">
            Pick the moment you want your guests to have when they open your invitation. Every design below is a live
            demo, so open one and try it.
          </p>
        </div>
        <div className="mt-12">
          <MomentsBrowser templates={TEMPLATE_LIST} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
