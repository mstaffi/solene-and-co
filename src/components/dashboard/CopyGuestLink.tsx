"use client";

import { useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function CopyGuestLink({ path }: { path: string }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const url = origin ? `${origin}${path}` : path;
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-3">
      <p className="break-all font-sans text-xs text-stone">{url}</p>
      <button
        type="button"
        onClick={() => void copy()}
        className="font-sans text-[10px] uppercase tracking-[0.16em] text-charcoal underline underline-offset-4"
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
