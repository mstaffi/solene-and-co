import type { Metadata } from "next";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { TemplateGallery } from "@/components/storefront/TemplateGallery";
import { TEMPLATE_LIST } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Invitation templates · Solène Digital Studio",
};

export default function TemplatesPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pt-14 sm:px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-[10px] uppercase tracking-[0.4em] text-terracotta-deep">
            The template atelier
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] sm:text-6xl">
            Choose the invitation your guests will <em className="text-rose-deep">open</em>.
          </h1>
          <p className="mt-5 font-serif text-xl text-stone">
            Every design is a living webpage. Open a demo to see the full experience, then make it
            yours with your names, date, venue, and photographs.
          </p>
        </div>
        <div className="mt-12">
          <TemplateGallery templates={TEMPLATE_LIST} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
