"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { OpeningProps } from "./openings";
import { Bauble, ConfettiBurst, GiftBox, LightString, Pearls, Snowfall, Snowflake, tartan } from "./holiday/ornaments";
import { shade } from "./motion/ornaments";

const CINEMA = [0.65, 0, 0.25, 1] as const;

function firstName(value: string) {
  return value.trim().split(/\s+/)[0] ?? value;
}

function title(first: string, second: string) {
  return second.trim() ? `${firstName(first)} & ${firstName(second)}` : first.trim();
}

function titleSize(first: string, second: string) {
  return `${Math.min(11, 150 / Math.max(title(first, second).length, 1)).toFixed(2)}cqw`;
}

function Prompt({ color, label }: { color: string; label: string }) {
  return (
    <motion.span
      animate={{ opacity: [0.45, 1, 0.45] }}
      transition={{ duration: 2.4, repeat: Infinity }}
      className="font-sans text-[10px] uppercase tracking-[0.4em]"
      style={{ color }}
    >
      {label}
    </motion.span>
  );
}

function Fade({ when, color, delay }: { when: boolean; color: string; delay: number }) {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{ background: color }}
      initial={{ opacity: 0 }}
      animate={{ opacity: when ? 1 : 0 }}
      transition={{ delay, duration: 0.8 }}
    />
  );
}

/** A wrapped present under twinkling lights. The lid lifts, light spills out and a card rises. */
export function GiftBoxOpening({ theme, first, second, nameClass, className, onTap, onDone, variant }: OpeningProps) {
  const [open, setOpen] = useState(false);
  const coquette = variant === "coquette";
  const paper = coquette ? shade(theme.accent, 0.22) : theme.accent;
  const ribbon = theme.line;

  function unwrap() {
    if (open) return;
    setOpen(true);
    onTap();
    window.setTimeout(onDone, 3100);
  }

  return (
    <button
      type="button"
      onClick={unwrap}
      aria-label="Open the gift"
      className={`@container relative flex w-full flex-col items-center justify-center overflow-hidden ${className}`}
      style={{ background: `radial-gradient(ellipse at 50% 60%, ${shade(theme.stage, 0.14)} 0%, ${theme.stage} 60%, ${shade(theme.stage, -0.3)} 100%)`, color: theme.stageInk }}
    >
      <LightString colors={coquette ? ["#FFE3EC", "#F6B5C8", "#FFFFFF"] : ["#FFE2A8", "#F7D27A", "#FFF4D6"]} className="absolute inset-x-0 top-0" />
      <Snowfall count={30} color="#FFFFFF" glow={coquette ? "rgba(214,120,150,0.5)" : "rgba(255,230,180,0.4)"} />
      {coquette && <Pearls className="absolute inset-x-[8%] top-16 opacity-90" />}

      <div className="relative flex flex-col items-center gap-6 px-6 text-center">
        <p className="font-sans text-[10px] uppercase tracking-[0.42em]" style={{ color: theme.line }}>
          A gift for you
        </p>
        <p className={`${nameClass} leading-tight`} style={{ fontSize: titleSize(first, second) }}>{title(first, second)}</p>

        <div className="relative aspect-square w-[min(58cqw,280px)]">
          <motion.div
            className="absolute inset-x-[10%] bottom-[30%] top-[-30%] rounded-full"
            style={{ background: `radial-gradient(ellipse at 50% 100%, ${theme.line}cc 0%, ${theme.line}33 45%, transparent 70%)` }}
            initial={{ opacity: 0, scaleY: 0.3 }}
            animate={open ? { opacity: 1, scaleY: 1 } : { opacity: 0, scaleY: 0.3 }}
            transition={{ duration: 1, delay: 0.5 }}
          />
          <motion.div
            className="absolute inset-x-[22%] top-[34%] flex aspect-[4/3] items-center justify-center rounded-sm bg-white shadow-lg"
            initial={{ y: 0, opacity: 0 }}
            animate={open ? { y: "-70%", opacity: 1 } : { y: 0, opacity: 0 }}
            transition={{ duration: 1, delay: 0.7, ease: CINEMA }}
          >
            <span className={`${nameClass} text-2xl`} style={{ color: theme.accent }}>
              {`${first.trim()[0] ?? ""}${second.trim()[0] ?? ""}`.toUpperCase()}
            </span>
          </motion.div>
          <motion.div
            className="absolute inset-0"
            animate={open ? { y: 0 } : { y: [0, -6, 0], rotate: [0, -1.5, 1.5, 0] }}
            transition={open ? { duration: 0.2 } : { duration: 2.6, repeat: Infinity }}
          >
            <GiftBox paper={paper} ribbon={ribbon} open={open} className="h-full w-full" />
          </motion.div>
        </div>

        <div className="h-4">{!open && <Prompt color={theme.line} label="Untie the ribbon" />}</div>
      </div>

      <Fade when={open} color={theme.paper} delay={2.3} />
    </button>
  );
}

/** A glass bauble swaying on a velvet ribbon over tartan. Tap and it spins open in light. */
export function BaubleOpening({ theme, first, second, nameClass, className, onTap, onDone }: OpeningProps) {
  const [open, setOpen] = useState(false);

  function reveal() {
    if (open) return;
    setOpen(true);
    onTap();
    window.setTimeout(onDone, 2900);
  }

  return (
    <button
      type="button"
      onClick={reveal}
      aria-label="Open the ornament"
      className={`@container relative flex w-full flex-col items-center overflow-hidden ${className}`}
      style={{ ...tartan(theme.stage, "#7A2433", theme.line), color: theme.stageInk }}
    >
      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 42%, ${shade(theme.stage, -0.1)}55 0%, ${shade(theme.stage, -0.55)}ee 75%)` }} />
      <Snowfall count={26} />

      <motion.div
        className="relative flex flex-col items-center"
        style={{ transformOrigin: "50% 0%" }}
        animate={open ? { rotate: 0 } : { rotate: [-4, 4, -4] }}
        transition={open ? { duration: 0.4 } : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="block h-[16dvh] w-[3px]" style={{ background: `linear-gradient(${theme.accent}, ${shade(theme.accent, -0.3)})` }} />
        <motion.div
          className="relative w-[min(46cqw,220px)]"
          animate={open ? { rotateY: 360, scale: 1.25 } : { rotateY: 0, scale: 1 }}
          transition={{ duration: 1.4, ease: CINEMA }}
        >
          <Bauble color={theme.accent} accent={theme.line} className="h-auto w-full drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)]" />
          <motion.span
            className="absolute inset-[12%_8%_0_8%] rounded-full"
            style={{ background: `radial-gradient(circle, #FFF8E1 0%, ${theme.line}aa 35%, transparent 70%)` }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={open ? { opacity: 1, scale: 3 } : { opacity: 0, scale: 0.4 }}
            transition={{ duration: 1.2, delay: 1 }}
          />
        </motion.div>
      </motion.div>

      <div className="relative mt-auto mb-[12dvh] flex flex-col items-center gap-4 px-6 text-center">
        <div className="border px-6 py-4" style={{ borderColor: theme.line, background: `${shade(theme.stage, -0.4)}cc` }}>
          <p className="font-sans text-[9px] uppercase tracking-[0.4em]" style={{ color: theme.line }}>You are invited</p>
          <p className={`${nameClass} mt-1 leading-tight`} style={{ fontSize: titleSize(first, second) }}>{title(first, second)}</p>
        </div>
        <div className="h-4">{!open && <Prompt color={theme.line} label="Tap the ornament" />}</div>
      </div>

      <Fade when={open} color={theme.paper} delay={2.1} />
    </button>
  );
}

/** A frosted window. Tapping melts a clearing from the touch point to reveal the winter scene. */
export function FrostOpening({ theme, first, second, nameClass, className, onTap, onDone, artwork }: OpeningProps) {
  const [origin, setOrigin] = useState<string | null>(null);

  function clear(event: React.MouseEvent<HTMLButtonElement>) {
    if (origin) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX ? ((event.clientX - box.left) / box.width) * 100 : 50;
    const y = event.clientY ? ((event.clientY - box.top) / box.height) * 100 : 50;
    setOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
    onTap();
    window.setTimeout(onDone, 2800);
  }

  return (
    <button
      type="button"
      onClick={clear}
      aria-label="Clear the frost and open the invitation"
      className={`@container relative block w-full overflow-hidden ${className}`}
      style={{ background: theme.stage, color: theme.stageInk }}
    >
      {artwork?.backdrop && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={artwork.backdrop} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover blur-md" />
      )}
      <div className="absolute inset-0" style={{ background: `linear-gradient(160deg, ${theme.paper}e6, ${shade(theme.line, 0.6)}cc 60%, ${theme.paper}f0)` }} />
      {artwork?.backdrop && origin && (
        <motion.img
          src={artwork.backdrop}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ clipPath: `circle(0% at ${origin})` }}
          animate={{ clipPath: `circle(150% at ${origin})` }}
          transition={{ duration: 1.8, ease: [0.4, 0, 0.2, 1] }}
        />
      )}
      <Snowfall count={34} color="#FFFFFF" glow="rgba(90,130,180,0.55)" />

      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-8 text-center"
        animate={{ opacity: origin ? 0 : 1, scale: origin ? 1.08 : 1 }}
        transition={{ duration: 0.9 }}
      >
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }}>
          <Snowflake color={theme.line} className="h-[28cqw] max-h-36 w-[28cqw] max-w-36" />
        </motion.div>
        <p className="font-sans text-[10px] uppercase tracking-[0.42em]" style={{ color: shade(theme.line, -0.25) }}>
          The winter edit
        </p>
        <p className={`${nameClass} leading-tight`} style={{ color: theme.ink, fontSize: titleSize(first, second) }}>{title(first, second)}</p>
        <Prompt color={shade(theme.line, -0.3)} label="Tap to clear the frost" />
      </motion.div>

      <Fade when={Boolean(origin)} color={theme.paper} delay={2} />
    </button>
  );
}

/** A champagne-gold clock at one minute to midnight. Tap to count down and ring in the new year. */
export function MidnightOpening({ theme, first, second, nameClass, className, onTap, onDone }: OpeningProps) {
  const [count, setCount] = useState<number | null>(null);
  const gold = theme.line;

  function start() {
    if (count !== null) return;
    setCount(3);
    onTap();
    window.setTimeout(() => setCount(2), 700);
    window.setTimeout(() => setCount(1), 1400);
    window.setTimeout(() => setCount(0), 2100);
    window.setTimeout(onDone, 3700);
  }

  const struck = count === 0;

  return (
    <button
      type="button"
      onClick={start}
      aria-label="Count down to midnight and open the invitation"
      className={`@container relative flex w-full flex-col items-center justify-center overflow-hidden ${className}`}
      style={{ background: `radial-gradient(ellipse at 50% 45%, #1C1A17 0%, ${theme.stage} 70%)`, color: theme.stageInk }}
    >
      <svg viewBox="-100 -100 200 200" className="absolute h-[140%] w-[140%] opacity-25" aria-hidden>
        {Array.from({ length: 36 }, (_, i) => (
          <line key={i} x1="0" y1="0" x2="0" y2="-100" stroke={gold} strokeWidth={i % 3 ? 0.25 : 0.6} transform={`rotate(${i * 10})`} />
        ))}
      </svg>

      <div className="relative flex flex-col items-center gap-6 px-6 text-center">
        <p className="font-sans text-[10px] uppercase tracking-[0.42em]" style={{ color: gold }}>
          Ring in the new year with
        </p>
        <p className={`${nameClass} leading-tight`} style={{ fontSize: titleSize(first, second) }}>{title(first, second)}</p>

        <div className="relative aspect-square w-[min(60cqw,280px)]">
          <svg viewBox="-50 -50 100 100" className="h-full w-full" aria-hidden>
            <circle r="47" fill="#0E0D0B" stroke={gold} strokeWidth="1.6" />
            <circle r="43" fill="none" stroke={gold} strokeWidth="0.4" />
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1="0" y1="-40" x2="0" y2={i % 3 ? "-36.5" : "-34"} stroke={gold} strokeWidth={i % 3 ? 0.8 : 1.6} transform={`rotate(${i * 30})`} />
            ))}
            <motion.line
              x1="0" y1="4" x2="0" y2="-22" stroke={gold} strokeWidth="2.2" strokeLinecap="round"
              initial={{ rotate: -2 }}
              animate={{ rotate: count !== null ? 0 : -2 }}
              transition={{ duration: 0.5 }}
              style={{ originX: "0px", originY: "0px" }}
            />
            <motion.line
              x1="0" y1="6" x2="0" y2="-33" stroke={gold} strokeWidth="1.2" strokeLinecap="round"
              initial={{ rotate: -6 }}
              animate={{ rotate: count === null ? -6 : 0 }}
              transition={{ duration: 2.1, ease: "linear" }}
              style={{ originX: "0px", originY: "0px" }}
            />
            <circle r="2.4" fill={gold} />
          </svg>
          <AnimatePresence mode="popLayout">
            {count !== null && count > 0 && (
              <motion.span
                key={count}
                className="absolute inset-0 flex items-center justify-center font-italiana text-[26cqw] leading-none sm:text-8xl"
                style={{ color: gold, textShadow: `0 0 30px ${gold}` }}
                initial={{ opacity: 0, scale: 1.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.4 }}
              >
                {count}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="h-4">{count === null && <Prompt color={gold} label="Tap to start the countdown" />}</div>
      </div>

      {struck && (
        <>
          <ConfettiBurst colors={[gold, shade(gold, 0.4), "#FFFFFF", shade(gold, -0.25)]} count={56} />
          <motion.div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(circle, ${gold}aa, transparent 60%)` }} initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ duration: 1.2 }} />
        </>
      )}

      <Fade when={struck} color={theme.paper} delay={0.9} />
    </button>
  );
}
