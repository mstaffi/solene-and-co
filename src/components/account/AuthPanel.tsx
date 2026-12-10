"use client";

import { useActionState, useState } from "react";
import { signInAction, signUpAction, type AuthState } from "@/app/account/actions";

const inputClass =
  "mt-2 w-full border border-line bg-ivory px-3 py-3 font-sans text-sm outline-none focus:border-charcoal";
const labelClass = "font-sans text-[10px] uppercase tracking-[0.22em] text-stone";

export function AuthPanel({ next, defaultTab = "register" }: { next: string; defaultTab?: "register" | "signin" }) {
  const [tab, setTab] = useState(defaultTab);
  const [registerState, register, registering] = useActionState<AuthState, FormData>(signUpAction, {});
  const [signInState, signIn, signingIn] = useActionState<AuthState, FormData>(signInAction, {});

  return (
    <div className="border border-line bg-ivory p-6 sm:p-8">
      <div role="tablist" className="grid grid-cols-2 border-b border-line">
        {[
          ["register", "Create account"],
          ["signin", "Sign in"],
        ].map(([id, label]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => setTab(id as "register" | "signin")}
            className={`-mb-px border-b-2 pb-3 font-sans text-[11px] uppercase tracking-[0.2em] ${
              tab === id ? "border-charcoal text-charcoal" : "border-transparent text-stone"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "register" ? (
        <form action={register} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next} />
          <label className="block">
            <span className={labelClass}>Your name</span>
            <input name="name" required autoComplete="name" defaultValue={registerState.name} className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Email</span>
            <input name="email" type="email" required autoComplete="email" defaultValue={registerState.email} className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Password</span>
            <input name="password" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
          </label>
          {registerState.error && <p role="alert" className="text-sm text-rose-deep">{registerState.error}</p>}
          <button
            type="submit"
            disabled={registering}
            className="w-full bg-charcoal px-6 py-4 font-sans text-[11px] uppercase tracking-[0.24em] text-cream disabled:opacity-60"
          >
            {registering ? "Creating account…" : "Create account & continue"}
          </button>
        </form>
      ) : (
        <form action={signIn} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next} />
          <label className="block">
            <span className={labelClass}>Email</span>
            <input name="email" type="email" required autoComplete="email" defaultValue={signInState.email} className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Password</span>
            <input name="password" type="password" required autoComplete="current-password" className={inputClass} />
          </label>
          {signInState.error && <p role="alert" className="text-sm text-rose-deep">{signInState.error}</p>}
          <button
            type="submit"
            disabled={signingIn}
            className="w-full bg-charcoal px-6 py-4 font-sans text-[11px] uppercase tracking-[0.24em] text-cream disabled:opacity-60"
          >
            {signingIn ? "Signing in…" : "Sign in & continue"}
          </button>
        </form>
      )}
    </div>
  );
}
