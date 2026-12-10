"use client";

import { useEffect, useState } from "react";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function Countdown({ eventDate, eventTime }: { eventDate: string; eventTime: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const target = new Date(`${eventDate}T${eventTime || "00:00"}:00`).getTime();
  const remaining = now === null || Number.isNaN(target) ? null : Math.max(0, target - now);

  const cells = [
    { label: "Days", value: remaining === null ? null : Math.floor(remaining / 86_400_000) },
    { label: "Hours", value: remaining === null ? null : Math.floor((remaining % 86_400_000) / 3_600_000) },
    { label: "Minutes", value: remaining === null ? null : Math.floor((remaining % 3_600_000) / 60_000) },
    { label: "Seconds", value: remaining === null ? null : Math.floor((remaining % 60_000) / 1000) },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3" aria-live="off">
      {cells.map((cell) => (
        <div
          key={cell.label}
          className="border px-1 py-4 text-center"
          style={{ borderColor: "color-mix(in srgb, var(--line) 45%, transparent)", background: "var(--panel)" }}
        >
          <p className="font-display text-3xl tabular-nums sm:text-4xl">
            {cell.value === null ? "--" : pad(cell.value)}
          </p>
          <p className="mt-2 font-sans text-[9px] uppercase tracking-[0.22em] text-[var(--muted)]">
            {cell.label}
          </p>
        </div>
      ))}
    </div>
  );
}
