"use client";

import { useActionState, useEffect, useRef } from "react";
import { addGuestAction, type GuestFormState } from "@/app/dashboard/actions";

const inputClass =
  "mt-1.5 w-full border border-line bg-cream px-3 py-2.5 font-sans text-sm outline-none focus:border-charcoal";
const labelClass = "font-sans text-[10px] uppercase tracking-[0.2em] text-stone";

export function AddGuestForm({ invitationId }: { invitationId: string }) {
  const [state, action, pending] = useActionState<GuestFormState, FormData>(addGuestAction, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_6rem_auto]">
      <input type="hidden" name="invitationId" value={invitationId} />
      <label className="block">
        <span className={labelClass}>Guest name</span>
        <input name="name" required maxLength={120} className={inputClass} />
      </label>
      <label className="block">
        <span className={labelClass}>Email (optional)</span>
        <input name="email" type="email" maxLength={160} className={inputClass} />
      </label>
      <label className="block">
        <span className={labelClass}>Party</span>
        <input name="partySize" type="number" min={1} max={10} defaultValue={1} className={inputClass} />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="h-[42px] bg-charcoal px-5 font-sans text-[10px] uppercase tracking-[0.2em] text-cream disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add guest"}
      </button>
      {state.error && (
        <p role="alert" className="text-sm text-rose-deep sm:col-span-4">
          {state.error}
        </p>
      )}
    </form>
  );
}
