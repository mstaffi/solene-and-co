"use client";

import { useActionState } from "react";
import { saveEtsyAppAction, type SetupState } from "./actions";

const inputClass =
  "mt-2 w-full border border-line bg-ivory px-3 py-3 font-sans text-sm outline-none focus:border-charcoal";

export function EtsySetupForm({ sql }: { sql: string }) {
  const [state, action, pending] = useActionState<SetupState, FormData>(saveEtsyAppAction, {});

  return (
    <form action={action} className="border border-line bg-ivory p-6 sm:p-8">
      <h2 className="font-display text-3xl">Your Etsy app</h2>
      <label className="mt-6 block">
        <span className="font-sans text-[10px] uppercase tracking-[0.22em] text-stone">Keystring</span>
        <input name="keystring" required autoComplete="off" spellCheck={false} className={inputClass} />
      </label>
      <label className="mt-5 block">
        <span className="font-sans text-[10px] uppercase tracking-[0.22em] text-stone">Shared secret</span>
        <input name="secret" type="password" required autoComplete="off" spellCheck={false} className={inputClass} />
      </label>
      {state.error && (
        <div role="alert" className="mt-4">
          <p className="text-sm text-rose-deep">{state.error}</p>
          <textarea readOnly value={sql} rows={12} className="mt-3 w-full border border-line bg-cream p-3 font-sans text-xs" />
        </div>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-6 w-full bg-charcoal px-6 py-4 font-sans text-[11px] uppercase tracking-[0.24em] text-cream disabled:opacity-60"
      >
        {pending ? "Saving…" : "Connect the shop"}
      </button>
    </form>
  );
}
