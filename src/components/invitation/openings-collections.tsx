"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { OpeningProps } from "./openings";
import { Garland, Mandala, shade } from "./motion/ornaments";

const CINEMA = [0.65, 0, 0.25, 1] as const;

function firstName(value: string) {
  return value.trim().split(/\s+/)[0] ?? value;
}

function Prompt({ color, label }: { color: string; label: string }) {
  return (
    <motion.span
      animate={{ opacity: [0.45, 1, 0.45] }}
      transition={{ duration: 2.4, repeat: Infinity }}
      className="font-sans text-[10px] uppercase tracking-[0.42em]"
      style={{ color }}
    >
      {label}
    </motion.span>
  );
}

/**
 * Oversized names part like a magazine spread while a slit of photography widens to fill the page.
 * Sizes use container units so the layout holds in the editor's phone frame.
 */
export function EditorialOpening({ theme, first, second, nameClass, className, onTap, onDone, artwork }: OpeningProps) {
  const [opened, setOpened] = useState(false);
  const one = firstName(first);
  const two = second.trim() ? firstName(second) : "";
  const nameSize = `${Math.min(19, 120 / Math.max(one.length, two.length, 1)).toFixed(2)}cqw`;

  function open() {
    if (opened) return;
    setOpened(true);
    onTap();
    window.setTimeout(onDone, 2700);
  }

  return (
    <button
      type="button"
      onClick={open}
      aria-label="Open the invitation"
      className={`@container relative block w-full overflow-hidden text-left ${className}`}
      style={{ background: theme.stage, color: theme.stageInk }}
    >
      {artwork?.backdrop && (
        <motion.div
          className="absolute inset-0"
          initial={{ clipPath: "inset(30% 41% 30% 41%)" }}
          animate={{ clipPath: opened ? "inset(0% 0% 0% 0%)" : "inset(30% 41% 30% 41%)" }}
          transition={{ duration: 1.5, ease: CINEMA, delay: opened ? 0.25 : 0 }}
        >
          <motion.img
            src={artwork.backdrop}
            alt=""
            className="h-full w-full object-cover grayscale"
            animate={{ scale: opened ? 1 : 1.18 }}
            transition={{ duration: 2.2, ease: CINEMA }}
          />
        </motion.div>
      )}

      <div className="absolute inset-x-[6%] top-[5%] flex items-baseline justify-between border-b pb-2 font-sans text-[9px] uppercase tracking-[0.32em]" style={{ borderColor: theme.stageInk }}>
        <span>N° 01</span>
        <span>The invitation</span>
      </div>
      <div className="absolute inset-x-[6%] bottom-[5%] flex items-baseline justify-between border-t pt-2 font-sans text-[9px] uppercase tracking-[0.32em]" style={{ borderColor: theme.stageInk }}>
        <span style={{ color: theme.accent }}>{opened ? "" : "Tap to open"}</span>
        <span>Solène Digital Studio</span>
      </div>

      <motion.p
        className={`${nameClass} absolute inset-x-0 top-[12%] text-center uppercase leading-[0.9] tracking-[-0.02em]`}
        style={{ fontSize: nameSize }}
        animate={opened ? { y: "-140%", opacity: 0 } : { y: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease: CINEMA }}
      >
        {one}
      </motion.p>
      <motion.p
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-serif text-[9cqw] italic"
        style={{ color: theme.accent }}
        animate={{ opacity: opened ? 0 : 1 }}
        transition={{ duration: 0.4 }}
      >
        {two ? "&" : ""}
      </motion.p>
      {two && (
        <motion.p
          className={`${nameClass} absolute inset-x-0 bottom-[12%] text-center uppercase leading-[0.9] tracking-[-0.02em]`}
          style={{ fontSize: nameSize }}
          animate={opened ? { y: "140%", opacity: 0 } : { y: 0, opacity: 1 }}
          transition={{ duration: 1.2, ease: CINEMA }}
        >
          {two}
        </motion.p>
      )}

      {!artwork?.backdrop && !opened && (
        <span className="absolute inset-x-0 top-1/2 mt-12 text-center">
          <Prompt color={theme.stageInk} label="Tap to open" />
        </span>
      )}

      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.paper }}
        initial={{ opacity: 0 }}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={{ delay: 1.9, duration: 0.7 }}
      />
    </button>
  );
}

function PetalBurst({ colors }: { colors: string[] }) {
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
      {Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const distance = 160 + (i % 4) * 60;
        return (
          <motion.span
            key={i}
            className="absolute block h-3 w-2.5"
            style={{ background: colors[i % colors.length], borderRadius: "80% 0 80% 0" }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
            animate={{ x: Math.cos(angle) * distance, y: Math.sin(angle) * distance + 80, opacity: 0, rotate: 360, scale: 1.2 }}
            transition={{ duration: 1.8, ease: [0.2, 0.7, 0.3, 1] }}
          />
        );
      })}
    </div>
  );
}

/** Swaying marigold garlands frame a turning medallion; tapping it blooms into the invitation. */
export function MedallionOpening({ theme, first, second, nameClass, className, onTap, onDone }: OpeningProps) {
  const [opened, setOpened] = useState(false);
  const gold = theme.line;
  const title = second.trim() ? `${firstName(first)} & ${firstName(second)}` : firstName(first);
  const garlands = [
    { left: "3%", flowers: 12 },
    { left: "14%", flowers: 7 },
    { left: "25%", flowers: 4 },
    { left: "71%", flowers: 4 },
    { left: "82%", flowers: 7 },
    { left: "93%", flowers: 12 },
  ];

  function open() {
    if (opened) return;
    setOpened(true);
    onTap();
    window.setTimeout(onDone, 2800);
  }

  return (
    <button
      type="button"
      onClick={open}
      aria-label="Open the invitation"
      className={`@container relative flex w-full flex-col items-center justify-center overflow-hidden ${className}`}
      style={{ background: `radial-gradient(ellipse at 50% 45%, ${shade(theme.stage, 0.18)} 0%, ${theme.stage} 55%, ${shade(theme.stage, -0.35)} 100%)`, color: theme.stageInk }}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-6"
        style={{ background: `repeating-linear-gradient(90deg, ${gold} 0 10px, ${shade(gold, -0.3)} 10px 12px)` }}
      />
      {garlands.map((garland, i) => (
        <motion.div
          key={garland.left}
          className="absolute top-4 w-[6%] max-w-[30px] -translate-x-1/2"
          style={{ left: garland.left }}
          animate={{ y: opened ? "-110%" : "0%" }}
          transition={{ duration: 1.1, ease: CINEMA, delay: opened ? 0.15 + (i % 3) * 0.08 : 0 }}
        >
          <Garland flowers={garland.flowers} delay={i * 0.4} className="h-auto w-full" />
        </motion.div>
      ))}

      <motion.div
        className="relative aspect-square w-[min(84cqw,440px)]"
        animate={opened ? { scale: 3.2, rotate: 60, opacity: 0 } : { scale: 1, rotate: 0, opacity: 1 }}
        transition={opened ? { duration: 1.7, ease: [0.5, 0, 0.6, 1], delay: 0.2 } : { duration: 0.3 }}
      >
        <Mandala color={gold} accent={theme.accent} speed={opened ? 6 : 1} className="absolute inset-0 h-full w-full" />
        <div
          className="absolute inset-[29%] flex flex-col items-center justify-center rounded-full text-center"
          style={{ background: `radial-gradient(circle, ${shade(theme.stage, 0.08)} 0%, ${shade(theme.stage, -0.2)} 100%)`, boxShadow: `0 0 0 2px ${gold}, 0 0 40px ${gold}55` }}
        >
          <p className="font-sans text-[7px] uppercase tracking-[0.36em]" style={{ color: gold }}>
            You are invited
          </p>
          <p className={`${nameClass} mt-1 px-2 text-[6.5cqw] leading-tight`}>{title}</p>
        </div>
      </motion.div>

      <div className="mt-8 h-4">{!opened && <Prompt color={gold} label="Tap the medallion" />}</div>

      {opened && <PetalBurst colors={["#F4A836", "#E9782B", theme.accent, "#F7D774"]} />}

      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.paper }}
        initial={{ opacity: 0 }}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={{ delay: 2.0, duration: 0.8 }}
      />
    </button>
  );
}
