import Link from "next/link";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";

const plans = [
  {
    name: "Essential",
    price: "$39",
    note: "CAD · one invitation",
    points: ["Animated opening & invitation", "Names, date, venue, map, schedule", "Photo gallery & music", "Unique link and QR code"],
  },
  {
    name: "Signature",
    price: "$69",
    note: "CAD · one invitation",
    featured: true,
    points: ["Everything in Essential", "RSVP form with meal preferences", "Guest messages", "Guest list & attendance totals"],
  },
  {
    name: "Bespoke",
    price: "$149+",
    note: "CAD · $149 deposit",
    points: ["Everything in Signature", "Custom design and copy by Solène", "Personal photo curation", "Priority production"],
  },
];

export default function PricingPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Pricing</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">One payment. No subscription.</h1>
          <p className="mt-4 font-serif text-xl text-stone">Edit your invitation as often as you like until your day.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`flex flex-col border p-8 ${plan.featured ? "border-charcoal bg-charcoal text-cream" : "border-line bg-ivory"}`}
            >
              <h2 className="font-display text-3xl">{plan.name}</h2>
              <p className="mt-4 font-display text-5xl">{plan.price}</p>
              <p className={`mt-1 font-sans text-[10px] uppercase tracking-[0.18em] ${plan.featured ? "text-rose" : "text-stone"}`}>{plan.note}</p>
              <ul className={`mt-8 flex-1 space-y-3 font-serif text-lg ${plan.featured ? "text-cream/85" : "text-stone"}`}>
                {plan.points.map((point) => (
                  <li key={point}>· {point}</li>
                ))}
              </ul>
              <Link
                href="/templates"
                className={`mt-10 inline-block px-5 py-3 text-center font-sans text-[10px] uppercase tracking-[0.22em] ${plan.featured ? "bg-cream text-charcoal" : "bg-charcoal text-cream"}`}
              >
                Choose a design
              </Link>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
