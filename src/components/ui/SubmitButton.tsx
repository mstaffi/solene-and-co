"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  pending: pendingLabel,
  className = "w-full bg-charcoal px-6 py-4 font-sans text-[11px] uppercase tracking-[0.24em] text-cream disabled:opacity-60",
}: {
  children: React.ReactNode;
  pending: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingLabel : children}
    </button>
  );
}
