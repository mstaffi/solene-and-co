import Link from "next/link";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";

export default function WeddingsPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 py-16">
        <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Wedding invitations</p>
        <h1 className="mt-3 font-display text-5xl">An invitation that opens like a door.</h1>
        <p className="mt-5 font-serif text-xl leading-8 text-stone">
          Each Solène wedding invitation is a living page: a cinematic opening, your names and
          announcement, a countdown, the day’s schedule, a map to the venue, your photographs,
          music, and an RSVP that returns to you.
        </p>
        <div className="mt-10 overflow-hidden border border-line">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/invitations/romance-venue.jpg" alt="" className="w-full object-cover" />
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/templates" className="bg-charcoal px-6 py-3.5 font-sans text-[10px] uppercase tracking-[0.24em] text-cream">
            Browse wedding templates
          </Link>
          <Link href="/templates/royal-majestic/demo" className="border border-charcoal px-6 py-3.5 font-sans text-[10px] uppercase tracking-[0.24em]">
            Open a demo
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
