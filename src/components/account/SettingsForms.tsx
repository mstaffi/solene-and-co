"use client";

import { useActionState } from "react";
import { changePasswordAction, updateProfileAction, type SettingsState } from "@/app/account/actions";

const inputClass =
  "mt-2 w-full border border-line bg-cream px-3 py-3 font-sans text-sm outline-none focus:border-charcoal";
const labelClass = "font-sans text-[10px] uppercase tracking-[0.22em] text-stone";
const buttonClass =
  "bg-charcoal px-6 py-3.5 font-sans text-[10px] uppercase tracking-[0.22em] text-cream disabled:opacity-60";

function Feedback({ state }: { state: SettingsState }) {
  if (state.error) return <p role="alert" className="text-sm text-rose-deep">{state.error}</p>;
  if (state.ok) return <p role="status" className="text-sm text-charcoal">{state.ok}</p>;
  return null;
}

export function SettingsForms({ name, email }: { name: string; email: string }) {
  const [profileState, saveProfile, savingProfile] = useActionState<SettingsState, FormData>(updateProfileAction, {});
  const [passwordState, savePassword, savingPassword] = useActionState<SettingsState, FormData>(changePasswordAction, {});

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form action={saveProfile} className="space-y-4 border border-line bg-ivory p-6">
        <h2 className="font-display text-2xl">Your details</h2>
        <label className="block">
          <span className={labelClass}>Name</span>
          <input name="name" required maxLength={80} defaultValue={name} autoComplete="name" className={inputClass} />
        </label>
        <label className="block">
          <span className={labelClass}>Email</span>
          <input name="email" type="email" required defaultValue={email} autoComplete="email" className={inputClass} />
        </label>
        <Feedback state={profileState} />
        <button type="submit" disabled={savingProfile} className={buttonClass}>
          {savingProfile ? "Saving…" : "Save details"}
        </button>
      </form>

      <form action={savePassword} className="space-y-4 border border-line bg-ivory p-6">
        <h2 className="font-display text-2xl">Password</h2>
        <label className="block">
          <span className={labelClass}>Current password</span>
          <input name="current" type="password" required autoComplete="current-password" className={inputClass} />
        </label>
        <label className="block">
          <span className={labelClass}>New password</span>
          <input name="password" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
        </label>
        <Feedback state={passwordState} />
        <button type="submit" disabled={savingPassword} className={buttonClass}>
          {savingPassword ? "Updating…" : "Change password"}
        </button>
      </form>
    </div>
  );
}
