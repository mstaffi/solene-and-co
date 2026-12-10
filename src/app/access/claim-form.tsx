"use client";

import { useActionState } from "react";
import { claimEtsyAction, type ClaimState } from "./actions";

const inputClass =
  "mt-2 w-full border border-line bg-ivory px-3 py-3 font-sans text-sm outline-none focus:border-charcoal";

export function ClaimForm() {
  const [state, action, pending] = useActionState<ClaimState, FormData>(claimEtsyAction, {});

  return (
    <form action={action} className="border border-line bg-ivory p-6 sm:p-8">
      <h2 className="font-display text-3xl">Your Etsy order</h2>
      <p className="mt-2 font-serif text-lg text-stone">
        Use the number from your receipt. You will not go through checkout again.
      </p>
      <label className="mt-6 block">
        <span className="font-sans text-[10px] uppercase tracking-[0.22em] text-stone">Order number</span>
        <input
          name="order"
          required
          inputMode="numeric"
          autoComplete="off"
          placeholder="1234567890"
          defaultValue={state.order}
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
        {pending ? "Checking your order…" : "Open my invitation"}
      </button>
    </form>
  );
}
