import Image from "next/image";
import Link from "next/link";
import { BRAND_NAME, BRAND_WORDMARK } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-ivory px-5 py-14">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 text-center">
        <Image
          src={BRAND_WORDMARK}
          alt={BRAND_NAME}
          width={900}
          height={392}
          unoptimized
          loading="eager"
          className="h-14 w-auto sm:h-16"
        />
        <nav className="flex flex-wrap justify-center gap-6 font-sans text-[10px] uppercase tracking-[0.22em] text-stone">
          <Link href="/templates">Templates</Link>
          <Link href="/moments">Moments</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/dashboard">My invitations</Link>
        </nav>
        <p className="font-serif text-stone">Digital invitations, made by hand in Montréal.</p>
      </div>
    </footer>
  );
}
