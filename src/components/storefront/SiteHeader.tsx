import Image from "next/image";
import Link from "next/link";

const links = [
  { href: "/templates", label: "Templates" },
  { href: "/moments", label: "Moments" },
  { href: "/weddings", label: "Weddings" },
  { href: "/celebrations", label: "Celebrations" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" aria-label="Solène & Co. home" className="shrink-0">
          <Image
            src="/brand/wordmark.png"
            alt="Solène & Co., Creative Digital Studio"
            width={900}
            height={210}
            preload
            loading="eager"
            className="h-8 w-auto min-[360px]:h-9 sm:h-11"
          />
        </Link>
        <nav className="hidden items-center gap-7 font-sans text-[11px] uppercase tracking-[0.22em] md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-stone transition hover:text-charcoal">
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/dashboard"
          className="whitespace-nowrap border border-charcoal px-2.5 py-2 font-sans text-[10px] uppercase tracking-[0.14em] transition min-[360px]:px-3 min-[360px]:tracking-[0.2em] hover:bg-charcoal hover:text-cream"
        >
          My invitations
        </Link>
      </div>
      <nav className="flex gap-5 overflow-x-auto border-t border-line px-5 py-2.5 font-sans text-[10px] uppercase tracking-[0.18em] md:hidden">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="shrink-0 text-stone">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
