"use client";

import { useId, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { shade } from "../motion/ornaments";

function seeded(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/**
 * Snow that falls the full height of whatever contains it. Each flake rides a column as tall as
 * the container, so the fall distance is correct in both full-screen and phone-frame previews.
 */
const emptySubscribe = () => () => {};

export function Snowfall({ count = 36, color = "#FFFFFF", glow = "rgba(120,140,170,0.35)", className = "" }: { count?: number; color?: string; glow?: string; className?: string }) {
  const reduced = useReducedMotion();
  const client = useSyncExternalStore(emptySubscribe, () => true, () => false);
  if (reduced || !client) return null;
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {Array.from({ length: count }, (_, i) => {
        const size = 2 + seeded(i + 3) * 5;
        const duration = 9 + seeded(i + 30) * 10;
        return (
          <motion.span
            key={i}
            className="absolute inset-y-0 block"
            style={{ left: `${seeded(i + 1) * 100}%`, width: size }}
            initial={{ y: "-100%" }}
            animate={{ y: ["-100%", "100%"], x: [0, (seeded(i + 60) - 0.5) * 50, 0] }}
            transition={{ duration, delay: -seeded(i + 90) * duration, repeat: Infinity, ease: "linear" }}
          >
            <span
              className="absolute bottom-0 block rounded-full"
              style={{ width: size, height: size, background: color, opacity: 0.55 + seeded(i + 120) * 0.45, boxShadow: `0 0 ${size * 1.5}px ${glow}` }}
            />
          </motion.span>
        );
      })}
    </div>
  );
}

/** A sagging string of bulbs that twinkle in sequence. */
export function LightString({ colors, count = 13, sag = 22, className = "" }: { colors: string[]; count?: number; sag?: number; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <div aria-hidden className={`pointer-events-none relative h-12 w-full ${className}`}>
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-8 w-full">
        <path d={`M0 2 Q50 ${2 + sag * 0.75} 100 2`} stroke="#2E3A2E" strokeWidth="0.35" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        const top = (2 + 2 * t * (1 - t) * sag * 0.75) * (32 / 20) + 2;
        const color = colors[i % colors.length];
        return (
          <motion.span
            key={i}
            className="absolute block h-3.5 w-2.5 -translate-x-1/2 rounded-b-full rounded-t-[40%]"
            style={{ left: `${t * 100}%`, top, background: `radial-gradient(circle at 40% 35%, #FFFFFF, ${color} 55%, ${shade(color, -0.3)})`, boxShadow: `0 0 10px 2px ${color}` }}
            animate={reduced ? undefined : { opacity: [1, 0.35, 1], boxShadow: [`0 0 12px 3px ${color}`, `0 0 2px 0px ${color}`, `0 0 12px 3px ${color}`] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: (i % 4) * 0.45 }}
          >
            <span className="absolute -top-1 left-1/2 block h-1.5 w-1.5 -translate-x-1/2 rounded-sm bg-[#3A3A32]" />
          </motion.span>
        );
      })}
    </div>
  );
}

/** A satin ribbon that draws itself across the page. */
export function RibbonDivider({ color, className = "" }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 240 30" className={`h-7 w-60 ${className}`} aria-hidden fill="none">
      <motion.path
        d="M2 15 C 40 2, 70 28, 108 15 C 116 12, 124 12, 132 15 C 170 28, 200 2, 238 15"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, ease: "easeInOut" }}
      />
      <motion.path
        d="M2 15 C 40 2, 70 28, 108 15 C 116 12, 124 12, 132 15 C 170 28, 200 2, 238 15"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, ease: "easeInOut", delay: 0.1 }}
      />
      <motion.g initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 1.2, type: "spring" }} style={{ originX: "120px", originY: "15px" }}>
        <path d="M120 15 C 108 3, 98 6, 102 15 C 98 24, 108 27, 120 15 Z" fill={color} />
        <path d="M120 15 C 132 3, 142 6, 138 15 C 142 24, 132 27, 120 15 Z" fill={color} />
        <circle cx="120" cy="15" r="3.5" fill={shade(color, -0.2)} />
      </motion.g>
    </svg>
  );
}

export function tartan(base: string, stripe: string, line: string): React.CSSProperties {
  const band = `transparent 0 16px, ${stripe} 16px 28px, transparent 28px 36px, ${line} 36px 39px, transparent 39px 52px`;
  return {
    backgroundColor: base,
    backgroundImage: `repeating-linear-gradient(90deg, ${band}), repeating-linear-gradient(0deg, ${band})`,
  };
}

/** A strand of pearls, drawn as a softly drooping row of beads. */
export function Pearls({ count = 21, className = "" }: { count?: number; className?: string }) {
  return (
    <div aria-hidden className={`relative h-6 w-full ${className}`}>
      {Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1);
        return (
          <span
            key={i}
            className="absolute block h-3 w-3 -translate-x-1/2 rounded-full"
            style={{ left: `${t * 100}%`, top: 14 * t * (1 - t) * 4 - 4, background: "radial-gradient(circle at 35% 30%, #FFFFFF, #F3E7E4 45%, #D9C2BE)", boxShadow: "0 1px 2px rgba(120,80,80,0.3)" }}
          />
        );
      })}
    </div>
  );
}

/** A wrapped present. When `open`, the lid lifts away and the ribbon falls loose. */
export function GiftBox({ paper, ribbon, open, className = "" }: { paper: string; ribbon: string; open: boolean; className?: string }) {
  const id = useId().replace(/\W/g, "");
  return (
    <div className={`relative ${className}`} style={{ perspective: "800px" }}>
      <div className="absolute inset-x-[4%] bottom-0 top-[30%] rounded-b-md" style={{ background: `linear-gradient(160deg, ${shade(paper, 0.12)}, ${shade(paper, -0.18)})`, boxShadow: "0 18px 30px -14px rgba(0,0,0,0.5)" }}>
        <motion.span className="absolute inset-y-0 left-1/2 w-[14%] -translate-x-1/2" style={{ background: ribbon }} animate={{ opacity: open ? 0.25 : 1 }} />
      </div>
      <motion.div
        className="absolute inset-x-0 top-[20%] h-[16%] rounded-sm"
        style={{ background: `linear-gradient(180deg, ${shade(paper, 0.2)}, ${shade(paper, -0.05)})`, boxShadow: "0 4px 8px rgba(0,0,0,0.25)", transformOrigin: "10% 100%" }}
        animate={open ? { y: "-180%", rotate: -16, opacity: 0 } : { y: "0%", rotate: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.3, 0, 0.2, 1] }}
      >
        <span className="absolute inset-y-0 left-1/2 w-[14%] -translate-x-1/2" style={{ background: ribbon }} />
        <svg viewBox="0 0 60 30" className="absolute bottom-[80%] left-1/2 w-[46%] -translate-x-1/2" aria-hidden>
          <defs>
            <linearGradient id={`bow${id}`} x1="0" x2="1">
              <stop offset="0" stopColor={shade(ribbon, -0.15)} />
              <stop offset="0.5" stopColor={shade(ribbon, 0.25)} />
              <stop offset="1" stopColor={shade(ribbon, -0.15)} />
            </linearGradient>
          </defs>
          <path d="M30 26 C 16 4, 2 8, 6 20 C 9 28, 22 27, 30 26 Z" fill={`url(#bow${id})`} />
          <path d="M30 26 C 44 4, 58 8, 54 20 C 51 28, 38 27, 30 26 Z" fill={`url(#bow${id})`} />
          <circle cx="30" cy="25" r="4" fill={shade(ribbon, -0.25)} />
        </svg>
      </motion.div>
    </div>
  );
}

/** A glass bauble with a crown cap and a painted shine. */
export function Bauble({ color, accent, className = "" }: { color: string; accent: string; className?: string }) {
  const id = useId().replace(/\W/g, "");
  return (
    <svg viewBox="0 0 100 116" className={className} aria-hidden>
      <defs>
        <radialGradient id={`g${id}`} cx="0.36" cy="0.34" r="0.75">
          <stop offset="0" stopColor={shade(color, 0.55)} />
          <stop offset="0.45" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.45)} />
        </radialGradient>
      </defs>
      <circle cx="50" cy="66" r="48" fill={`url(#g${id})`} />
      <path d="M8 60 Q50 74 92 60" stroke={accent} strokeWidth="2.2" fill="none" opacity="0.85" />
      <path d="M10 76 Q50 90 90 76" stroke={accent} strokeWidth="1.2" fill="none" opacity="0.7" strokeDasharray="2 4" />
      <ellipse cx="34" cy="44" rx="11" ry="6" fill="#FFFFFF" opacity="0.45" transform="rotate(-30 34 44)" />
      <rect x="40" y="12" width="20" height="10" rx="2" fill={accent} />
      <path d="M44 12 a6 6 0 1 1 12 0" stroke={accent} strokeWidth="2" fill="none" />
    </svg>
  );
}

export function Snowflake({ color, className = "" }: { color: string; className?: string }) {
  return (
    <svg viewBox="-12 -12 24 24" className={className} aria-hidden stroke={color} strokeWidth="0.9" strokeLinecap="round" fill="none">
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 60})`}>
          <path d="M0 0 V-10.5 M0 -6 L-2.6 -8.6 M0 -6 L2.6 -8.6 M0 -3 L-1.8 -4.8 M0 -3 L1.8 -4.8" />
        </g>
      ))}
      <circle r="1.3" fill={color} stroke="none" />
    </svg>
  );
}

/** Gold confetti and streamers that burst from the centre once. */
export function ConfettiBurst({ colors, count = 40 }: { colors: string[]; count?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const distance = 140 + seeded(i) * 200;
        return (
          <motion.span
            key={i}
            className="absolute block"
            style={{ width: i % 3 ? 6 : 3, height: i % 3 ? 10 : 18, background: colors[i % colors.length], borderRadius: 1 }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{ x: Math.cos(angle) * distance, y: Math.sin(angle) * distance + 160, opacity: 0, rotate: 540 * (i % 2 ? 1 : -1) }}
            transition={{ duration: 2, ease: [0.15, 0.7, 0.3, 1] }}
          />
        );
      })}
    </div>
  );
}
