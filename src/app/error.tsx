"use client";

import Link from "next/link";

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center px-5 text-center">
      <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Solène Digital Studio</p>
      <h1 className="mt-4 font-display text-4xl">Something went wrong</h1>
      <p className="mt-4 font-serif text-lg text-stone">
        We could not load this page. Your invitations and replies are safe. Please try again.
      </p>
      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="bg-charcoal px-6 py-3 font-sans text-[10px] uppercase tracking-[0.22em] text-cream"
        >
          Try again
        </button>
        <Link href="/" className="border border-charcoal px-6 py-3 font-sans text-[10px] uppercase tracking-[0.22em]">
          Home
        </Link>
      </div>
    </main>
  );
}
