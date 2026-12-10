import Link from "next/link";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";

const soon = ["Engagements", "Bridal showers", "Birthdays", "Anniversaries", "Baby showers"];

export default function CelebrationsPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-16">
        <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Celebrations</p>
        <h1 className="mt-3 font-display text-5xl">More occasions are coming.</h1>
        <p className="mt-5 font-serif text-xl leading-8 text-stone">
          Weddings come first. The same invitation experience (openings, countdowns, maps, music,
          and RSVPs) will follow for every celebration.
        </p>
        <ul className="mt-10 space-y-3">
          {soon.map((item) => (
            <li key={item} className="flex items-center justify-between border-b border-line pb-3 font-display text-2xl">
              {item}
              <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-lavender">Soon</span>
            </li>
          ))}
        </ul>
        <Link href="/templates" className="mt-12 inline-block bg-charcoal px-6 py-3.5 font-sans text-[10px] uppercase tracking-[0.24em] text-cream">
          Start with a wedding
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
