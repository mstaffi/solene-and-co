"use client";

import { useActionState } from "react";
import { saveEtsyListingAction, type ListingState } from "./actions";

const inputClass =
  "mt-2 w-full border border-line bg-ivory px-3 py-3 font-sans text-sm outline-none focus:border-charcoal";

export function ListingForm() {
  const [state, action, pending] = useActionState<ListingState, FormData>(saveEtsyListingAction, {});

  return (
    <form action={action} className="mt-8 border border-line bg-ivory p-6 text-left">
      <label className="block">
        <span className="font-sans text-[10px] uppercase tracking-[0.22em] text-stone">Listing URL or number</span>
        <input
          name="listing"
          required
          autoComplete="off"
          placeholder="https://www.etsy.com/listing/1234567890/…"
          className={inputClass}
        />
      </label>
      {state.error && (
        <p role="alert" className="mt-4 text-sm text-rose-deep">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-6 w-full bg-charcoal px-6 py-4 font-sans text-[11px] uppercase tracking-[0.24em] text-cream disabled:opacity-60"
      >
        {pending ? "Saving…" : "Use this listing"}
      </button>
    </form>
  );
}
