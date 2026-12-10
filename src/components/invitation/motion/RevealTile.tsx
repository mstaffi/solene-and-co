"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export function useRevealSet() {
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const toggle = (index: number) =>
    setRevealed((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  const all = (count: number) => setRevealed(new Set(Array.from({ length: count }, (_, i) => i)));
  return { revealed, toggle, all };
}

/**
 * A tappable tile that hides its children under a cover. "lift" raises the cover like a veil;
 * "flip" turns the tile over in 3D.
 */
export function RevealTile({
  revealed,
  onToggle,
  cover,
  children,
  effect = "lift",
  label,
  className = "",
  style,
}: {
  revealed: boolean;
  onToggle: () => void;
  cover: React.ReactNode;
  children: React.ReactNode;
  effect?: "lift" | "flip";
  label: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  if (effect === "flip") {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={revealed}
        aria-label={revealed ? `Hide ${label}` : `Reveal ${label}`}
        className={`relative block ${className}`}
        style={{ perspective: "1000px", ...style }}
      >
        <motion.span
          className="relative block h-full w-full"
          style={{ transformStyle: "preserve-3d" }}
          animate={{ rotateY: revealed ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 140, damping: 18 }}
        >
          <span className="absolute inset-0 block" style={{ backfaceVisibility: "hidden" }}>
            {cover}
          </span>
          <span className="absolute inset-0 block" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
            {children}
          </span>
        </motion.span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={revealed}
      aria-label={revealed ? `Hide ${label}` : `Reveal ${label}`}
      className={`relative block overflow-hidden ${className}`}
      style={style}
    >
      <motion.span
        className="absolute inset-0 block"
        animate={{ scale: revealed ? 1 : 1.12 }}
        transition={{ duration: 1.4, ease: [0.2, 0.6, 0.2, 1] }}
      >
        {children}
      </motion.span>
      <motion.span
        className="absolute inset-0 block origin-top"
        animate={revealed ? { y: "-104%", scaleY: 0.92 } : { y: "0%", scaleY: 1 }}
        transition={{ duration: 1.1, ease: [0.7, 0, 0.2, 1] }}
      >
        {cover}
      </motion.span>
    </button>
  );
}
