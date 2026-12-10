"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { HolidayStyle, OpeningStyle, TemplateConfig, TemplateTheme } from "@/lib/types";
import { EditorialOpening, MedallionOpening } from "./openings-collections";
import { BaubleOpening, FrostOpening, GiftBoxOpening, MidnightOpening } from "./openings-holiday";
import { ChateauOpening, RibbonOpening } from "./openings-couture";
import { BloomOpening, CloudsOpening, CurtainOpening, ImperialOpening, RoseOpening, StarlightOpening } from "./openings-royal";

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
  doors: ImperialOpening,
  envelope: EnvelopeOpening,
  rose: RoseOpening,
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
