"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { HolidayStyle, OpeningStyle, TemplateConfig, TemplateTheme } from "@/lib/types";
import { EditorialOpening, MedallionOpening } from "./openings-collections";
import { BaubleOpening, FrostOpening, GiftBoxOpening, MidnightOpening } from "./openings-holiday";
import { ChateauOpening, RibbonOpening } from "./openings-couture";

export type OpeningProps = {
  theme: TemplateTheme;
  artwork?: TemplateConfig["artwork"];
  first: string;
  second: string;
  nameClass: string;
  className: string;
  onTap: () => void;
  onDone: () => void;
  variant?: HolidayStyle;
};

function firstName(value: string) {
  return value.trim().split(/\s+/)[0] ?? value;
}

function initials(first: string, second: string) {
  return `${first.trim()[0] ?? ""}${second.trim()[0] ?? ""}`.toUpperCase();
}

function useOpen(onTap: () => void, onDone: () => void, duration: number) {
  const [open, setOpen] = useState(false);
  function trigger() {
    if (open) return;
    setOpen(true);
    onTap();
    window.setTimeout(onDone, duration);
  }
  return [open, trigger] as const;
}

function Prompt({ color, label = "Tap to open" }: { color: string; label?: string }) {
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

function Names({
  first,
  second,
  nameClass,
  color,
  amp,
  size = "text-4xl sm:text-5xl",
}: {
  first: string;
  second: string;
  nameClass: string;
  color: string;
  amp: string;
  size?: string;
}) {
  return (
    <div className="text-center" style={{ color }}>
      <p className={`${nameClass} ${size} leading-tight`}>{firstName(first)}</p>
      {second.trim() && (
        <>
          <p className="my-1 font-serif text-xl italic" style={{ color: amp }}>
            &amp;
          </p>
          <p className={`${nameClass} ${size} leading-tight`}>{firstName(second)}</p>
        </>
      )}
    </div>
  );
}

function DoorPanel({ theme, side }: { theme: TemplateTheme; side: "left" | "right" }) {
  return (
    <div
      className="absolute inset-0"
      style={{
        background: `linear-gradient(${side === "left" ? "90deg" : "270deg"}, ${theme.accent} 0%, color-mix(in srgb, ${theme.accent} 70%, black) 100%)`,
        boxShadow: "inset 0 0 60px rgba(0,0,0,0.45)",
      }}
    >
      <div className="absolute inset-x-[12%] top-[8%] bottom-[30%] rounded-t-[999px] border" style={{ borderColor: theme.line }}>
        <div className="absolute inset-[7%] rounded-t-[999px] border opacity-60" style={{ borderColor: theme.line }} />
      </div>
      <div className="absolute inset-x-[12%] bottom-[8%] h-[17%] border" style={{ borderColor: theme.line }}>
        <div className="absolute inset-[12%] border opacity-60" style={{ borderColor: theme.line }} />
      </div>
      <div
        className={`absolute top-1/2 h-14 w-2 -translate-y-1/2 rounded-full ${side === "left" ? "right-[6%]" : "left-[6%]"}`}
        style={{ background: theme.line }}
      />
    </div>
  );
}

export function DoorsOpening({ theme, first, second, nameClass, className, onTap, onDone }: OpeningProps) {
  const [open, trigger] = useOpen(onTap, onDone, 1900);
  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Open the doors"
      className={`relative block w-full overflow-hidden ${className}`}
      style={{ background: theme.stage, perspective: "1800px" }}
    >
      <motion.div
        className="absolute inset-0"
        style={{ background: `radial-gradient(circle at 50% 50%, ${theme.line} 0%, transparent 62%)` }}
        animate={{ opacity: open ? 0.9 : 0.25 }}
        transition={{ duration: 1.4 }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <Names first={first} second={second} nameClass={nameClass} color={theme.stageInk} amp={theme.line} />
      </div>
      <div className="absolute inset-y-[6%] left-1/2 w-[min(88vw,520px)] -translate-x-1/2" style={{ transformStyle: "preserve-3d" }}>
        <motion.div
          className="absolute inset-y-0 left-0 w-1/2"
          style={{ transformOrigin: "left center" }}
          animate={{ rotateY: open ? -108 : 0 }}
          transition={{ duration: 1.7, ease: [0.65, 0, 0.25, 1] }}
        >
          <DoorPanel theme={theme} side="left" />
        </motion.div>
        <motion.div
          className="absolute inset-y-0 right-0 w-1/2"
          style={{ transformOrigin: "right center" }}
          animate={{ rotateY: open ? 108 : 0 }}
          transition={{ duration: 1.7, ease: [0.65, 0, 0.25, 1] }}
        >
          <DoorPanel theme={theme} side="right" />
        </motion.div>
        <motion.div
          className="absolute left-1/2 top-[14%] flex h-20 w-20 -translate-x-1/2 items-center justify-center rounded-full border-2"
          style={{ borderColor: theme.line, background: theme.stage, color: theme.line }}
          animate={{ opacity: open ? 0 : 1, scale: open ? 0.6 : 1 }}
          transition={{ duration: 0.4 }}
        >
          <span className="font-italiana text-2xl tracking-[0.12em]">{initials(first, second)}</span>
        </motion.div>
      </div>
      {!open && (
        <div className="absolute inset-x-0 top-[1.6%] flex justify-center">
          <Prompt color={theme.stageInk} label="Tap the doors" />
        </div>
      )}
    </button>
  );
}

export function EnvelopeOpening({ theme, first, second, nameClass, className, onTap, onDone }: OpeningProps) {
  const [open, trigger] = useOpen(onTap, onDone, 2300);
  const [flapBehind, setFlapBehind] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        trigger();
        window.setTimeout(() => setFlapBehind(true), 450);
      }}
      aria-label="Open the envelope"
      className={`relative flex w-full flex-col items-center justify-center gap-10 overflow-hidden px-6 ${className}`}
      style={{ background: theme.stage, color: theme.stageInk }}
    >
      <p className="font-sans text-[10px] uppercase tracking-[0.42em]" style={{ color: theme.muted }}>
        A letter for you
      </p>
      <motion.div
        className="relative aspect-[4/3] w-[min(84vw,420px)]"
        style={{ perspective: "1200px" }}
        animate={{ y: open ? 60 : 0 }}
        transition={{ delay: 0.5, duration: 1.2 }}
      >
        <div className="absolute inset-0 rounded-sm" style={{ background: `color-mix(in srgb, ${theme.line} 75%, black 8%)` }} />
        <motion.div
          className="absolute inset-x-[6%] top-[6%] bottom-[6%] flex items-center justify-center rounded-sm shadow-lg"
          style={{ background: theme.paper, zIndex: 2 }}
          animate={{ y: open ? "-62%" : "0%" }}
          transition={{ delay: 0.55, duration: 1.1, ease: [0.3, 0, 0.2, 1] }}
        >
          <Names first={first} second={second} nameClass={nameClass} color={theme.ink} amp={theme.accent} size="text-3xl sm:text-4xl" />
        </motion.div>
        <div
          className="absolute inset-0"
          style={{
            zIndex: 3,
            background: theme.line,
            clipPath: "polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)",
            boxShadow: "inset 0 -20px 40px rgba(0,0,0,0.08)",
          }}
        />
        <motion.div
          className="absolute inset-x-0 top-0 h-[58%] origin-top"
          style={{
            zIndex: flapBehind ? 1 : 4,
            background: `color-mix(in srgb, ${theme.line} 88%, white)`,
            clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          }}
          animate={{ rotateX: open ? 180 : 0 }}
          transition={{ duration: 0.8, ease: [0.5, 0, 0.3, 1] }}
        />
        <motion.div
          className="absolute left-1/2 top-[52%] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
          style={{ zIndex: 5, background: theme.accent, color: theme.paper, boxShadow: "0 6px 16px rgba(0,0,0,0.25)" }}
          animate={{ opacity: open ? 0 : 1, scale: open ? 1.3 : 1 }}
          transition={{ duration: 0.35 }}
        >
          <span className="font-italiana text-lg tracking-[0.1em]">{initials(first, second)}</span>
        </motion.div>
      </motion.div>
      {!open ? <Prompt color={theme.stageInk} label="Tap the seal" /> : <span className="h-3" />}
    </button>
  );
}

function curtainBackground(theme: TemplateTheme) {
  return `repeating-linear-gradient(90deg, rgba(0,0,0,0.32) 0px, rgba(255,255,255,0.05) 18px, rgba(0,0,0,0.32) 36px), linear-gradient(180deg, color-mix(in srgb, ${theme.accent} 85%, black), ${theme.accent})`;
}

export function CurtainOpening({ theme, first, second, nameClass, className, onTap, onDone }: OpeningProps) {
  const [open, trigger] = useOpen(onTap, onDone, 2000);
  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Raise the curtain"
      className={`relative block w-full overflow-hidden ${className}`}
      style={{ background: theme.stage }}
    >
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(ellipse at 50% 30%, color-mix(in srgb, ${theme.paper} 55%, transparent) 0%, transparent 60%)` }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
        <p className="font-sans text-[10px] uppercase tracking-[0.42em]" style={{ color: theme.line }}>
          Tonight
        </p>
        <Names first={first} second={second} nameClass={nameClass} color={theme.stageInk} amp={theme.line} />
      </div>
      <motion.div
        className="absolute inset-y-0 left-0 w-[52%]"
        style={{ background: curtainBackground(theme), transformOrigin: "left top" }}
        animate={open ? { x: "-92%", scaleX: 0.55 } : { x: "0%", scaleX: 1 }}
        transition={{ duration: 1.8, ease: [0.6, 0, 0.2, 1] }}
      />
      <motion.div
        className="absolute inset-y-0 right-0 w-[52%]"
        style={{ background: curtainBackground(theme), transformOrigin: "right top" }}
        animate={open ? { x: "92%", scaleX: 0.55 } : { x: "0%", scaleX: 1 }}
        transition={{ duration: 1.8, ease: [0.6, 0, 0.2, 1] }}
      />
      <div
        className="absolute inset-x-0 top-0 h-16"
        style={{
          background: `linear-gradient(180deg, color-mix(in srgb, ${theme.accent} 70%, black), ${theme.accent})`,
          borderBottom: `3px solid ${theme.line}`,
          boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
        }}
      />
      {!open && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
          <span
            className="flex h-20 w-20 items-center justify-center rounded-full border"
            style={{ borderColor: theme.line, color: theme.line }}
          >
            <span className="font-display text-2xl">{initials(first, second)}</span>
          </span>
          <Prompt color={theme.stageInk} label="Tap to raise the curtain" />
        </div>
      )}
    </button>
  );
}

const PETAL_COLORS = ["#D9A0B2", "#DF9873", "#CDBFD8", "#E8B9C6", "#F0C2A6", "#DCCFE5"];

export function BloomOpening({ theme, first, second, nameClass, className, onTap, onDone }: OpeningProps) {
  const [open, trigger] = useOpen(onTap, onDone, 1600);
  const petals = Array.from({ length: 16 }, (_, i) => i);
  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Open the bloom"
      className={`relative flex w-full flex-col items-center justify-center gap-10 overflow-hidden ${className}`}
      style={{ background: theme.stage }}
    >
      <div className="relative h-[min(78vw,380px)] w-[min(78vw,380px)]">
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: open ? 40 : 360 }}
          transition={open ? { duration: 1.2 } : { duration: 60, repeat: Infinity, ease: "linear" }}
        >
          {petals.map((i) => {
            const angle = (360 / petals.length) * i;
            return (
              <motion.span
                key={i}
                className="absolute left-1/2 top-1/2 block h-[34%] w-[16%] rounded-[50%]"
                style={{
                  background: PETAL_COLORS[i % PETAL_COLORS.length],
                  transformOrigin: "50% 100%",
                  marginLeft: "-8%",
                  marginTop: "-34%",
                  rotate: angle,
                  opacity: 0.88,
                }}
                animate={open ? { scale: 1.8, opacity: 0, y: -80 } : { scale: [0.96, 1.04, 0.96] }}
                transition={open ? { duration: 1.1, delay: i * 0.02 } : { duration: 4, repeat: Infinity, delay: i * 0.12 }}
              />
            );
          })}
        </motion.div>
        <motion.div
          className="absolute left-1/2 top-1/2 flex h-[46%] w-[46%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
          style={{ background: theme.paper, boxShadow: "0 10px 40px rgba(0,0,0,0.12)", border: `1px solid ${theme.line}` }}
          animate={open ? { scale: 6, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 1.3, ease: [0.5, 0, 0.3, 1] }}
        >
          <span className={`${nameClass} text-3xl`} style={{ color: theme.ink }}>
            {second.trim() ? <>{firstName(first)[0]} &amp; {firstName(second)[0]}</> : firstName(first)[0]}
          </span>
        </motion.div>
      </div>
      {!open ? <Prompt color={theme.ink} label="Touch the bloom" /> : <span className="h-3" />}
    </button>
  );
}

function pseudoRandom(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function StarlightOpening({ theme, first, second, nameClass, className, onTap, onDone }: OpeningProps) {
  const [open, trigger] = useOpen(onTap, onDone, 1500);
  const stars = Array.from({ length: 70 }, (_, i) => ({
    left: (pseudoRandom(i + 1) * 100).toFixed(2),
    top: (pseudoRandom(i + 101) * 100).toFixed(2),
    size: (1 + pseudoRandom(i + 201) * 2.5).toFixed(1),
    delay: Math.round(pseudoRandom(i + 301) * 30) / 10,
  }));
  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Touch the star"
      className={`relative flex w-full flex-col items-center justify-center gap-8 overflow-hidden ${className}`}
      style={{ background: `radial-gradient(ellipse at 50% 20%, #3B3060 0%, ${theme.stage} 65%)` }}
    >
      {stars.map((star, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{ left: `${star.left}%`, top: `${star.top}%`, width: `${star.size}px`, height: `${star.size}px`, background: theme.line }}
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 2.6, repeat: Infinity, delay: star.delay }}
        />
      ))}
      <p className="relative font-sans text-[10px] uppercase tracking-[0.42em]" style={{ color: theme.muted }}>
        Sous les étoiles
      </p>
      <Names first={first} second={second} nameClass={nameClass} color={theme.stageInk} amp={theme.line} />
      <motion.svg
        viewBox="0 0 40 40"
        className="relative h-16 w-16"
        animate={{ scale: [1, 1.15, 1], rotate: [0, 8, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        <path d="M20 0 L23 17 L40 20 L23 23 L20 40 L17 23 L0 20 L17 17 Z" fill={theme.line} />
      </motion.svg>
      {!open && <Prompt color={theme.stageInk} label="Touch the star" />}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(circle at 50% 70%, ${theme.line} 0%, ${theme.accent} 35%, ${theme.paper} 80%)` }}
        initial={{ clipPath: "circle(0% at 50% 70%)" }}
        animate={{ clipPath: open ? "circle(150% at 50% 70%)" : "circle(0% at 50% 70%)" }}
        transition={{ duration: 1.3, ease: [0.6, 0, 0.3, 1] }}
      />
    </button>
  );
}

const CLOUDS = [
  { side: -1, top: "8%", left: "-10%", size: "70%" },
  { side: 1, top: "14%", left: "45%", size: "75%" },
  { side: -1, top: "40%", left: "-20%", size: "80%" },
  { side: 1, top: "48%", left: "40%", size: "85%" },
  { side: -1, top: "70%", left: "-5%", size: "75%" },
  { side: 1, top: "74%", left: "50%", size: "70%" },
];

export function CloudsOpening({ theme, first, second, nameClass, className, onTap, onDone }: OpeningProps) {
  const [open, trigger] = useOpen(onTap, onDone, 1900);
  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Part the clouds"
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden ${className}`}
      style={{ background: "linear-gradient(180deg, #CDBFD8 0%, #EBD3DD 45%, #F6D2BC 100%)" }}
    >
      <motion.div
        className="absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(255,236,214,0.95) 0%, rgba(223,152,115,0.25) 55%, transparent 70%)" }}
        animate={{ scale: open ? 2.4 : 1 }}
        transition={{ duration: 1.8 }}
      />
      <div className="relative z-10 flex flex-col items-center gap-6">
        <p className="font-sans text-[10px] uppercase tracking-[0.42em]" style={{ color: theme.muted }}>
          Above the valley
        </p>
        <Names first={first} second={second} nameClass={nameClass} color={theme.ink} amp={theme.accent} />
      </div>
      {CLOUDS.map((cloud, i) => (
        <motion.span
          key={i}
          className="absolute z-20 aspect-[2/1] rounded-full"
          style={{
            top: cloud.top,
            left: cloud.left,
            width: cloud.size,
            background: "radial-gradient(ellipse at 50% 60%, rgba(255,255,255,0.97) 0%, rgba(255,250,252,0.9) 45%, rgba(255,255,255,0) 72%)",
            filter: "blur(2px)",
          }}
          animate={open ? { x: `${cloud.side * 140}%`, opacity: 0 } : { x: [0, cloud.side * 12, 0] }}
          transition={open ? { duration: 1.7, ease: [0.5, 0, 0.3, 1] } : { duration: 8, repeat: Infinity }}
        />
      ))}
      {!open && (
        <div className="absolute inset-x-0 bottom-[8%] z-30 flex justify-center">
          <Prompt color={theme.ink} label="Tap to part the clouds" />
        </div>
      )}
    </button>
  );
}

export function SealOpening({ theme, first, second, nameClass, className, onTap, onDone }: OpeningProps) {
  const [open, trigger] = useOpen(onTap, onDone, 1300);
  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Break the seal"
      className={`relative flex w-full flex-col items-center justify-center gap-10 overflow-hidden px-6 ${className}`}
      style={{ background: theme.stage }}
    >
      <motion.div
        className="relative flex aspect-[3/4] w-[min(76vw,360px)] flex-col items-center justify-center border"
        style={{ borderColor: theme.line, background: theme.panel, boxShadow: "0 30px 80px rgba(0,0,0,0.25)" }}
        animate={open ? { y: -40, opacity: 0, scale: 1.04 } : { y: 0, opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.8 }}
      >
        <span className="mb-6 h-px w-14" style={{ background: theme.line }} />
        <Names first={first} second={second} nameClass={nameClass} color={theme.stageInk} amp={theme.line} />
        <span className="mt-6 h-px w-14" style={{ background: theme.line }} />
      </motion.div>
      <motion.span
        className="flex h-20 w-20 items-center justify-center rounded-full"
        style={{ background: theme.accent, color: theme.paper, boxShadow: "0 12px 30px rgba(0,0,0,0.3)" }}
        animate={open ? { scale: [1, 1.2, 0], rotate: 25, opacity: 0 } : { scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        <span className="font-italiana text-xl tracking-[0.1em]">{initials(first, second)}</span>
      </motion.span>
      {!open ? <Prompt color={theme.stageInk} label="Break the seal" /> : <span className="h-3" />}
    </button>
  );
}

export const OPENINGS: Record<OpeningStyle, (props: OpeningProps) => React.ReactNode> = {
  doors: DoorsOpening,
  envelope: EnvelopeOpening,
  curtain: CurtainOpening,
  bloom: BloomOpening,
  starlight: StarlightOpening,
  clouds: CloudsOpening,
  seal: SealOpening,
  chateau: ChateauOpening,
  ribbon: RibbonOpening,
  editorial: EditorialOpening,
  medallion: MedallionOpening,
  giftbox: GiftBoxOpening,
  bauble: BaubleOpening,
  frost: FrostOpening,
  midnight: MidnightOpening,
};
