"use client";

import { useState } from "react";
import { MEALS } from "@/lib/options";
import { isEmail, normalizeEmail } from "@/lib/reminder-schedule";
import type { RsvpSettings } from "@/lib/types";

const fieldClass =
  "mt-2 w-full border bg-transparent px-3 py-3 font-sans text-sm outline-none focus:border-[var(--accent)]";
const fieldStyle = { borderColor: "color-mix(in srgb, var(--line) 55%, transparent)" };
const labelClass = "font-sans text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]";

export function RsvpForm({
  mode,
  slug,
  settings,
}: {
  mode: "demo" | "preview" | "live";
  slug?: string;
  settings: RsvpSettings;
}) {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [lastReply, setLastReply] = useState<"yes" | "no">("yes");
  const [wantsReminder, setWantsReminder] = useState(false);
  const [lastReminder, setLastReminder] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const email = normalizeEmail(String(form.get("email") ?? ""));
    const reminder = attending === "yes" && wantsReminder;
    setStatus("saving");
    setError("");

    if (email && !isEmail(email)) {
      setStatus("error");
      setError("That email address looks incomplete.");
      return;
    }
    if (reminder && !email) {
      setStatus("error");
      setError("Please enter an email so we can send the reminder.");
      return;
    }

    if (mode !== "live" || !slug) {
      await new Promise((resolve) => window.setTimeout(resolve, 500));
      setLastReply(attending);
      setLastReminder(false);
      setStatus("done");
      formElement.reset();
      setWantsReminder(false);
      return;
    }

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          guestName: form.get("guestName"),
          attending,
          guestsCount: Number(form.get("guestsCount") ?? 1),
          meal: form.get("meal"),
          dietary: form.get("dietary"),
          message: form.get("message"),
          email,
          wantsReminder: reminder,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setStatus("error");
        setError(data.error ?? "We could not send your reply. Please try again.");
        return;
      }
    } catch {
      setStatus("error");
      setError("You appear to be offline. Please check your connection and try again.");
      return;
    }
    setLastReply(attending);
    setLastReminder(reminder);
    setStatus("done");
    formElement.reset();
    setWantsReminder(false);
  }

  if (status === "done") {
    return (
      <div className="border px-6 py-10 text-center" style={{ ...fieldStyle, background: "var(--panel)" }}>
        <p className="font-display text-3xl">{lastReply === "yes" ? "Thank you" : "You will be missed"}</p>
        <p className="mt-3 font-serif text-lg text-[var(--muted)]">
          {mode === "live"
            ? lastReminder
              ? "Your reply has been sent to the hosts. We will email you a reminder a week before and the day before."
              : "Your reply has been sent to the hosts."
            : "This is a demo, so your reply was not saved or sent to anyone."}
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setAttending("yes");
            setWantsReminder(false);
          }}
          className="mt-6 font-sans text-[10px] uppercase tracking-[0.24em] underline underline-offset-4"
        >
          Send another reply
        </button>
      </div>
    );
  }

  const coming = attending === "yes";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {mode !== "live" && (
        <p className="border border-dashed px-3 py-2 text-center font-sans text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]" style={fieldStyle}>
          {mode === "demo" ? "Demo form · replies are not saved" : "Preview · replies are not saved"}
        </p>
      )}
      <label className="block">
        <span className={labelClass}>Your name</span>
        <input required name="guestName" maxLength={120} autoComplete="name" className={fieldClass} style={fieldStyle} />
      </label>

      <label className="block">
        <span className={labelClass}>Email{coming && wantsReminder ? "" : " (optional)"}</span>
        <input
          name="email"
          type="email"
          maxLength={160}
          autoComplete="email"
          required={coming && wantsReminder}
          className={fieldClass}
          style={fieldStyle}
        />
      </label>

      <fieldset>
        <legend className={labelClass}>Will you attend?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(
            [
              ["yes", "Joyfully accepts"],
              ["no", "Regretfully declines"],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className="flex cursor-pointer items-center justify-center border px-1 py-3 text-center font-sans text-[10px] uppercase tracking-[0.12em] has-[:checked]:bg-[var(--panel)] has-[:checked]:font-semibold"
              style={fieldStyle}
            >
              <input
                className="sr-only"
                type="radio"
                name="attending"
                value={value}
                checked={attending === value}
                onChange={() => setAttending(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {coming && (
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="wantsReminder"
            checked={wantsReminder}
            onChange={(event) => setWantsReminder(event.target.checked)}
            className="mt-1"
          />
          <span className="font-serif text-base leading-6 text-[var(--ink)]">
            Email me a reminder a week before and the day before
          </span>
        </label>
      )}

      {coming && (settings.maxPartySize > 1 || settings.askMeal) && (
        <div className="grid grid-cols-2 gap-4">
          {settings.maxPartySize > 1 && (
            <label className="block">
              <span className={labelClass}>Attending, including you</span>
              <select name="guestsCount" defaultValue="1" className={`${fieldClass} bg-[var(--paper)]`} style={fieldStyle}>
                {Array.from({ length: settings.maxPartySize }, (_, i) => i + 1).map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>
          )}
          {settings.askMeal && (
            <label className="block">
              <span className={labelClass}>Meal</span>
              <select name="meal" className={`${fieldClass} bg-[var(--paper)]`} style={fieldStyle}>
                {MEALS.map((meal) => (
                  <option key={meal.value} value={meal.value}>
                    {meal.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}

      {coming && settings.askDietary && (
        <label className="block">
          <span className={labelClass}>Dietary requirements or allergies</span>
          <input name="dietary" maxLength={300} placeholder="e.g. nut allergy, gluten free" className={fieldClass} style={fieldStyle} />
        </label>
      )}

      <label className="block">
        <span className={labelClass}>A note for the hosts</span>
        <textarea name="message" rows={3} maxLength={1000} className={fieldClass} style={fieldStyle} />
      </label>

      {error && (
        <p role="alert" className="text-sm text-[var(--accent)]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "saving"}
        className="w-full px-6 py-4 font-sans text-[11px] uppercase tracking-[0.28em] disabled:opacity-60"
        style={{ background: "var(--ink)", color: "var(--paper)" }}
      >
        {status === "saving" ? "Sending…" : "Send reply"}
      </button>
    </form>
  );
}
