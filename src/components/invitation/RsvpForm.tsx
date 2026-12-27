"use client";

import { useState } from "react";
import { MEALS } from "@/lib/options";
import type { GuestInvite, RsvpSettings } from "@/lib/types";

const fieldClass =
  "mt-2 w-full border bg-transparent px-3 py-3 font-sans text-sm outline-none focus:border-[var(--accent)]";
const fieldStyle = { borderColor: "color-mix(in srgb, var(--line) 55%, transparent)" };
const labelClass = "font-sans text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]";

export function RsvpForm({
  mode,
  slug,
  settings,
  invite,
  hostView = false,
}: {
  mode: "demo" | "preview" | "live";
  slug?: string;
  settings: RsvpSettings;
  invite?: GuestInvite;
  hostView?: boolean;
}) {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [lastReply, setLastReply] = useState<"yes" | "no">("yes");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setStatus("saving");
    setError("");

    if (mode !== "live" || !slug) {
      await new Promise((resolve) => window.setTimeout(resolve, 500));
      setLastReply(attending);
      setStatus("done");
      formElement.reset();
      return;
    }

    if (!invite) {
      setStatus("error");
      setError("Please reply from the personal link that was sent to you.");
      return;
    }

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          invite: invite.code,
          guestName: invite.name,
          attending,
          guestsCount: Number(form.get("guestsCount") ?? 1),
          meal: form.get("meal"),
          dietary: form.get("dietary"),
          message: form.get("message"),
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
    setStatus("done");
    formElement.reset();
  }

  if (status === "done") {
    return (
      <div className="border px-6 py-10 text-center" style={{ ...fieldStyle, background: "var(--panel)" }}>
        <p className="font-display text-3xl">{lastReply === "yes" ? "Thank you" : "You will be missed"}</p>
        <p className="mt-3 font-serif text-lg text-[var(--muted)]">
          {mode === "live"
            ? "Your reply has been sent to the hosts."
            : "This is a demo, so your reply was not saved or sent to anyone."}
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setAttending("yes");
          }}
          className="mt-6 font-sans text-[10px] uppercase tracking-[0.24em] underline underline-offset-4"
        >
          Send another reply
        </button>
      </div>
    );
  }

  const coming = attending === "yes";
  const partyLimit = Math.min(settings.maxPartySize, invite?.partySize ?? settings.maxPartySize);

  if (mode === "live" && (hostView || !invite)) {
    return (
      <p className="border px-6 py-8 text-center font-serif text-lg leading-relaxed text-[var(--muted)]" style={fieldStyle}>
        Replies are received from each guest’s personal link. Open the Guests page to copy those links.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {mode !== "live" && (
        <p className="border border-dashed px-3 py-2 text-center font-sans text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]" style={fieldStyle}>
          {mode === "demo" ? "Demo form · replies are not saved" : "Preview · replies are not saved"}
        </p>
      )}
      <label className="block">
        <span className={labelClass}>Your name</span>
        <input
          required
          name="guestName"
          maxLength={120}
          autoComplete="name"
          defaultValue={invite?.name}
          readOnly={Boolean(invite)}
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
        <p className="font-serif text-lg leading-relaxed text-[var(--muted)]">
          Kindly include everyone who will attend in this reply. We look forward to welcoming those who have
          responded, and we are unable to receive guests who have not been included.
        </p>
      )}

      {coming && (partyLimit > 1 || settings.askMeal) && (
        <div className="grid grid-cols-2 gap-4">
          {partyLimit > 1 && (
            <label className="block">
              <span className={`${labelClass} block min-h-10`}>Attending, including you</span>
              <select name="guestsCount" defaultValue="1" className={`${fieldClass} bg-[var(--paper)]`} style={fieldStyle}>
                {Array.from({ length: partyLimit }, (_, i) => i + 1).map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>
          )}
          {settings.askMeal && (
            <label className="block">
              <span className={`${labelClass} block min-h-10`}>Meal</span>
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
