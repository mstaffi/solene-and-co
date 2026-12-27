export function PrivateInvitation() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-cream px-6">
      <div className="max-w-md text-center">
        <p className="font-sans text-[10px] uppercase tracking-[0.32em] text-stone">Solène Digital Studio</p>
        <h1 className="mt-5 font-display text-4xl text-charcoal sm:text-5xl">This invitation is private</h1>
        <p className="mt-4 font-serif text-xl leading-relaxed text-stone">
          Please open the personal link that was sent to you. That link is reserved for the invited guest.
        </p>
      </div>
    </main>
  );
}
