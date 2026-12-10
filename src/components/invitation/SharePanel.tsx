"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import QRCode from "qrcode";

const subscribe = () => () => {};

export function SharePanel({ path, dark = "#2B2628" }: { path: string; dark?: string }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const url = origin ? `${origin}${path}` : "";
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!url) return;
    let active = true;
    QRCode.toDataURL(url, { margin: 1, width: 240, color: { dark, light: "#00000000" } }).then((value) => {
      if (active) setQr(value);
    });
    return () => {
      active = false;
    };
  }, [url, dark]);

  async function copy() {
    if (!url) return;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="flex flex-col items-center gap-5">
      {qr && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qr} alt="QR code for the invitation link" className="h-36 w-36" />
      )}
      <p className="break-all text-center font-sans text-xs opacity-75">{url}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={copy}
          className="border px-6 py-3 font-sans text-[10px] uppercase tracking-[0.24em]"
          style={{ borderColor: "currentColor" }}
        >
          {copied ? "Link copied" : "Copy link"}
        </button>
        {qr && (
          <a
            href={qr}
            download="invitation-qr.png"
            className="border px-6 py-3 font-sans text-[10px] uppercase tracking-[0.24em]"
            style={{ borderColor: "currentColor" }}
          >
            Download QR
          </a>
        )}
      </div>
    </div>
  );
}
