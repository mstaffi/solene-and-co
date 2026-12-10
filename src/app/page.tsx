import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { BRAND_NAME, BRAND_WORDMARK } from "@/lib/brand";
import { TEMPLATE_LIST } from "@/lib/templates";

const featured = TEMPLATE_LIST.filter((template) => template.collection === "royal").slice(0, 3);

export default function Home() {
  return (
    <div>
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <Image
              src={BRAND_WORDMARK}
              alt={BRAND_NAME}
              width={900}
              height={392}
              unoptimized
              preload
              loading="eager"
              className="h-auto w-full max-w-md"
            />
            <h1 className="mt-10 max-w-xl font-display text-5xl leading-[1.02] sm:text-6xl">
              Invitations your guests <em className="text-rose-deep">open</em>, not scroll past.
            </h1>
            <p className="mt-6 max-w-md font-serif text-xl leading-8 text-stone">
              Animated wedding invitations with doors that part, envelopes that unseal, a live
              countdown, a map, music, and RSVPs that come straight back to you.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/templates"
                className="bg-charcoal px-6 py-3.5 font-sans text-[11px] uppercase tracking-[0.24em] text-cream"
              >
                Browse templates
              </Link>
              <Link
                href="/templates/royal-imperial/demo"
                className="border border-charcoal px-6 py-3.5 font-sans text-[11px] uppercase tracking-[0.24em]"
              >
                Open a live demo
              </Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -left-6 -top-6 h-40 w-40 rounded-full bg-lavender/60 blur-2xl" />
            <div className="absolute -bottom-8 -right-4 h-48 w-48 rounded-full bg-terracotta/40 blur-2xl" />
            <Link
              href="/templates/royal-imperial/demo"
              className="relative block overflow-hidden rounded-t-[999px] border border-line bg-ivory p-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/templates/royal-imperial.jpg"
                alt="Royal Imperial invitation"
                className="aspect-[3/4] w-full rounded-t-[999px] object-cover"
              />
              <span className="absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-cream px-4 py-2 font-sans text-[10px] uppercase tracking-[0.22em]">
                Royal Imperial · tap to open
              </span>
            </Link>
          </div>
        </section>

        <section className="border-y border-line bg-ivory py-16">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-3">
            {[
              ["01", "Choose", "Open any design as a live demo: the same experience your guests will have."],
              ["02", "Personalize", "Your names, date, venue, schedule, and photographs, with a live preview as you type."],
              ["03", "Share & gather", "One link and a QR code. Guests RSVP, choose meals, and leave you a note."],
            ].map(([n, title, copy]) => (
              <div key={n}>
                <p className="font-sans text-[11px] uppercase tracking-[0.28em] text-terracotta-deep">{n}</p>
                <h2 className="mt-3 font-display text-3xl">{title}</h2>
                <p className="mt-3 font-serif text-lg leading-7 text-stone">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="font-sans text-[11px] uppercase tracking-[0.32em] text-terracotta-deep">Solène Royal</p>
              <h2 className="mt-3 font-display text-4xl">Cinematic openings</h2>
            </div>
            <Link href="/templates" className="font-sans text-[11px] uppercase tracking-[0.2em] underline underline-offset-4">
              All templates
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-8">
            {featured.map((template) => (
              <Link key={template.id} href={`/templates/${template.id}/demo`} className="group">
                <div className="overflow-hidden rounded-t-[999px] border border-line bg-ivory p-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={template.cover}
                    alt=""
                    className="aspect-[3/4] w-full rounded-t-[999px] object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-4 font-display text-2xl">{template.name}</p>
                <p className="mt-1 font-serif text-stone">{template.description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5">
          <div className="grid overflow-hidden border border-line bg-charcoal text-cream md:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/invitations/storefront-atelier.jpg" alt="" className="h-72 w-full object-cover md:h-full" />
            <div className="p-10 sm:p-14">
              <p className="font-sans text-[11px] uppercase tracking-[0.32em] text-rose">Essential · Signature · Bespoke</p>
              <h2 className="mt-4 font-display text-5xl">From $39 CAD</h2>
              <p className="mt-4 font-serif text-xl text-cream/80">
                One payment per invitation, unlimited edits until your day. No subscription.
              </p>
              <Link
                href="/pricing"
                className="mt-8 inline-block border border-cream px-6 py-3 font-sans text-[11px] uppercase tracking-[0.24em]"
              >
                See pricing
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
