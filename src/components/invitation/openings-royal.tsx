"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { OpeningProps } from "./openings";
import { Drift } from "./motion/ornaments";

const CINEMA = [0.65, 0, 0.25, 1] as const;
const COVERS = {
  imperial: "/templates/royal-imperial.jpg",
  majestic: "/templates/royal-majestic.jpg",
  monarch: "/templates/royal-monarch.jpg",
  flora: "/templates/royal-flora.jpg",
  etoile: "/templates/royal-etoile.jpg",
  etoileCard: "/templates/royal-etoile-card.png",
  celeste: "/templates/royal-celeste.jpg",
} as const;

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

function useCinema(onTap: () => void, onDone: () => void, duration = 3400) {
  const reduced = Boolean(useReducedMotion());
  const [stage, setStage] = useState<"closed" | "pressing" | "open">("closed");
  function trigger() {
    if (stage !== "closed") return;
    setStage("pressing");
    onTap();
    window.setTimeout(() => setStage("open"), reduced ? 80 : 360);
    window.setTimeout(onDone, reduced ? 720 : duration);
  }
  return { stage, opened: stage === "open", trigger, reduced };
}

function Photo({
  src,
  className = "",
  pos,
  style,
}: {
  src: string;
  className?: string;
  pos?: string;
  style?: React.CSSProperties;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={`pointer-events-none select-none ${className}`} style={{ objectPosition: pos, ...style }} />
  );
}

function Couple({
  first,
  second,
  nameClass,
  color,
  gold,
  stacked = false,
}: {
  first: string;
  second: string;
  nameClass: string;
  color: string;
  gold: string;
  stacked?: boolean;
}) {
  const name = `${nameClass} text-[clamp(1.7rem,6.4vw,3rem)] leading-tight`;
  if (stacked) {
    return (
      <div className="text-center" style={{ color }}>
        <p className={name}>{firstName(first)}</p>
        {second.trim() && (
          <>
            <p className="my-0.5 font-serif text-2xl italic leading-none" style={{ color: gold }}>
              &amp;
            </p>
            <p className={name}>{firstName(second)}</p>
          </>
        )}
      </div>
    );
  }
  return (
    <p className={`${name} text-center`} style={{ color }}>
      {firstName(first)}
      {second.trim() && (
        <>
          <span className="mx-2 font-serif text-2xl italic" style={{ color: gold }}>
            &amp;
          </span>
          {firstName(second)}
        </>
      )}
    </p>
  );
}

function SplitLeaf({
  src,
  side,
  opened,
  reduced,
  idle,
  pos = "50%",
}: {
  src: string;
  side: "left" | "right";
  opened: boolean;
  reduced: boolean;
  idle: boolean;
  pos?: string;
}) {
  return (
    <motion.div
      className={`absolute inset-y-0 w-1/2 overflow-hidden ${side === "left" ? "left-0" : "right-0"}`}
      style={{
        transformOrigin: `${side} center`,
        transformStyle: "preserve-3d",
        boxShadow: side === "left" ? "14px 0 28px rgba(0,0,0,0.4)" : "-14px 0 28px rgba(0,0,0,0.4)",
      }}
      animate={
        reduced
          ? { opacity: opened ? 0 : 1 }
          : opened
            ? { rotateY: side === "left" ? -108 : 108 }
            : idle
              ? { rotateY: [0, side === "left" ? -1.2 : 1.2, 0] }
              : { rotateY: 0 }
      }
      transition={
        opened
          ? { duration: 1.9, ease: CINEMA }
          : { duration: 6.4, repeat: Infinity, ease: "easeInOut" }
      }
    >
      <Photo
        src={src}
        className="absolute inset-y-0 h-full w-[200%] max-w-none object-cover"
        pos={`${side === "left" ? "0%" : "100%"} ${pos}`}
        style={{ [side]: 0 }}
      />
    </motion.div>
  );
}

function Wash({ open, color, delay }: { open: boolean; color: string; delay: number }) {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-40"
      style={{ background: color }}
      initial={{ opacity: 0 }}
      animate={{ opacity: open ? 1 : 0 }}
      transition={{ delay: open ? delay : 0, duration: 0.8, ease: CINEMA }}
    />
  );
}

const SCALLOP =
  "polygon(0 0, 100% 0, 100% 38%, 91% 34%, 83% 48%, 75% 34%, 67% 48%, 58% 34%, 50% 54%, 42% 34%, 33% 48%, 25% 34%, 17% 48%, 9% 34%, 0 38%)";

/** Dusty-rose envelope from the original still life. The seal splits, the scalloped flap lifts, the letter rises. */
export function RoseOpening({ theme, first, second, nameClass, className, onTap, onDone, artwork }: OpeningProps) {
  const { stage, opened, trigger, reduced } = useCinema(onTap, onDone, 3600);
  const [flapBehind, setFlapBehind] = useState(false);
  const photo = artwork?.backdrop ?? COVERS.majestic;

  function begin() {
    if (stage !== "closed") return;
    trigger();
    window.setTimeout(() => setFlapBehind(true), reduced ? 160 : 980);
  }

  return (
    <button
      type="button"
      onClick={begin}
      aria-label="Break the seal and open the envelope"
      className={`relative block w-full overflow-hidden ${className}`}
      style={{ background: theme.stage }}
    >
      <Photo src={photo} className="absolute inset-0 h-full w-full scale-110 object-cover blur-[6px]" />
      <div className="absolute inset-0" style={{ background: `${theme.stage}c2` }} />
      <Drift kind="petal" colors={["#E7C4C0", "#D9A0B2", "#C9B3D4", "#E8C9B4"]} count={12} />

      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-4"
        style={{ transformOrigin: "50% 58%" }}
        animate={opened && !reduced ? { scale: 2.35, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={opened ? { delay: 1.85, duration: 1.45, ease: [0.5, 0, 0.6, 1] } : { duration: 0.3 }}
      >
        <div className="text-center" style={{ color: theme.stageInk }}>
          <p className="font-sans text-[9px] uppercase tracking-[0.46em]" style={{ color: theme.accent }}>
            A letter for you
          </p>
        </div>

        <motion.div
          className="relative w-[min(88%,420px)]"
          style={{ aspectRatio: "4 / 3.05", perspective: "1400px" }}
          animate={stage === "pressing" ? { scale: 0.97 } : { scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="absolute inset-0 overflow-hidden shadow-[0_28px_50px_-18px_rgba(80,40,40,0.45)]">
            <Photo src={photo} className="absolute inset-0 h-full w-full scale-[1.38] object-cover" pos="50% 50%" />
          </div>

          <div className="absolute inset-x-[9%] bottom-0 overflow-hidden" style={{ top: "-40%", zIndex: 2 }}>
            <motion.div
              className="absolute inset-x-0 bottom-0 flex h-[46%] items-center justify-center px-4"
              style={{
                background: `linear-gradient(180deg, #FFF8F2, ${theme.paper})`,
                boxShadow: "0 16px 28px -18px rgba(60,30,40,0.4)",
                transformOrigin: "50% 100%",
              }}
              initial={false}
              animate={opened && !reduced ? { y: "-118%", rotateX: 0 } : { y: "82%", rotateX: reduced ? 0 : 8 }}
              transition={{ delay: opened ? (reduced ? 0.05 : 1.05) : 0, duration: reduced ? 0.4 : 1.55, ease: [0.16, 0.72, 0.2, 1] }}
            >
              <div className="@container w-full text-center">
                <p className="font-sans text-[8px] uppercase tracking-[0.38em]" style={{ color: theme.accent }}>
                  You are invited
                </p>
                <div className="mt-1">
                  <Couple first={first} second={second} nameClass={nameClass} color={theme.ink} gold={theme.accent} stacked />
                </div>
              </div>
            </motion.div>
          </div>

          <div
            className="absolute inset-0 z-[3]"
            style={{
              backgroundImage: `url(${photo})`,
              backgroundSize: "138%",
              backgroundPosition: "50% 50%",
              clipPath: "polygon(0 46%, 100% 46%, 100% 100%, 0 100%)",
            }}
          />

          <motion.div
            className="absolute inset-x-0 top-0 h-[58%]"
            style={{
              zIndex: flapBehind ? 1 : 5,
              backgroundImage: `url(${photo})`,
              backgroundSize: "138%",
              backgroundPosition: "50% 18%",
              clipPath: SCALLOP,
              transformOrigin: "50% 0%",
              backfaceVisibility: "hidden",
              filter: "drop-shadow(0 10px 12px rgba(80,40,40,0.18))",
            }}
            animate={{ rotateX: opened && !reduced ? -158 : 0 }}
            transition={{ delay: opened ? (reduced ? 0 : 0.42) : 0, duration: reduced ? 0.35 : 1.1, ease: CINEMA }}
          />

          {!reduced && stage === "closed" && (
            <motion.span
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-[52%] z-[8] h-24 w-24 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full"
              style={{ background: "linear-gradient(110deg, transparent 28%, rgba(255,236,210,0.55) 50%, transparent 72%)" }}
              animate={{ x: ["-70%", "80%"], opacity: [0, 1, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut" }}
            />
          )}
        </motion.div>

        <div className="h-4">{stage === "closed" && <Prompt color={theme.stageInk} label="Tap the seal" />}</div>
      </motion.div>
      <Wash open={opened} color={theme.paper} delay={reduced ? 0.15 : 2.7} />
    </button>
  );
}

/** Midnight velvet from the original photograph. Panels swing open like doors onto the spotlight bouquet. */
export function CurtainOpening({ theme, first, second, nameClass, className, onTap, onDone, artwork }: OpeningProps) {
  const { stage, opened, trigger, reduced } = useCinema(onTap, onDone, 3600);
  const photo = artwork?.backdrop ?? COVERS.monarch;

  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Raise the curtain"
      className={`relative block w-full overflow-hidden ${className}`}
      style={{ background: theme.stage }}
    >
      <Photo src={photo} className="absolute inset-0 h-full w-full object-cover" pos="50% 50%" />
      <motion.div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(255,236,200,0.5) 0%, rgba(20,16,12,0.18) 42%, transparent 70%)" }}
        animate={{ opacity: opened ? 0.9 : 0.12 }}
        transition={{ duration: reduced ? 0.4 : 1.8, ease: CINEMA }}
      />

      <motion.div
        className="absolute inset-0 z-[5] flex flex-col items-center justify-end px-6 pb-[16%] sm:justify-center sm:pb-0"
        initial={false}
        animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 18 }}
        transition={{ delay: opened ? (reduced ? 0.08 : 1.2) : 0, duration: 0.9, ease: CINEMA }}
      >
        <div className="@container w-full max-w-lg text-center">
          <p className="mb-3 font-sans text-[9px] uppercase tracking-[0.46em]" style={{ color: theme.line }}>
            An evening in velvet
          </p>
          <Couple first={first} second={second} nameClass={nameClass} color={theme.ink} gold={theme.line} />
        </div>
      </motion.div>

      <div className="absolute inset-0 z-10" style={{ perspective: "1600px" }}>
        {(["left", "right"] as const).map((side) => (
          <SplitLeaf key={side} src={photo} side={side} opened={opened} reduced={reduced} idle={stage === "closed"} pos="50%" />
        ))}
      </div>

      <div
        className="absolute inset-x-0 top-0 z-20 h-12"
        style={{ background: "linear-gradient(180deg, #05060a, transparent)", borderBottom: `1.5px solid ${theme.line}` }}
      />
      {stage === "closed" && (
        <div className="absolute inset-x-0 bottom-[9%] z-20 flex justify-center">
          <Prompt color={theme.stageInk} label="Tap to raise the curtain" />
        </div>
      )}
      <Wash open={opened} color={theme.paper} delay={reduced ? 0.15 : 2.65} />
    </button>
  );
}

const BLOOM_RINGS = [
  { clip: "circle(16% at 50% 78%)", scale: 0.78, delay: 0.05 },
  { clip: "circle(28% at 50% 76%)", scale: 0.86, delay: 0.4 },
  { clip: "circle(42% at 50% 70%)", scale: 0.93, delay: 0.8 },
] as const;

/** The original wreath photograph, blooming ring by ring until the oval card can be read. */
export function BloomOpening({ theme, first, second, nameClass, className, onTap, onDone, artwork }: OpeningProps) {
  const { stage, opened, trigger, reduced } = useCinema(onTap, onDone, 3600);
  const photo = artwork?.backdrop ?? COVERS.flora;

  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Open the bloom"
      className={`relative block w-full overflow-hidden ${className}`}
      style={{ background: theme.stage }}
    >
      <Photo src={photo} className="absolute inset-0 h-full w-full scale-110 object-cover blur-[8px] opacity-50" />
      <div className="absolute inset-0" style={{ background: `${theme.stage}d4` }} />
      <Drift kind="petal" colors={["#E7B3C2", "#D9897A", "#CDB7D4", "#F0C7B4"]} count={10} />

      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-4"
        style={{ transformOrigin: "50% 48%" }}
        animate={opened && !reduced ? { scale: 2.2, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={opened ? { delay: 1.8, duration: 1.45, ease: [0.5, 0, 0.6, 1] } : { duration: 0.3 }}
      >
        <p className="font-sans text-[9px] uppercase tracking-[0.46em]" style={{ color: theme.accent }}>
          Among the flowers
        </p>

        <div className="relative w-[min(78%,420px)] overflow-hidden shadow-[0_30px_50px_-22px_rgba(80,40,40,0.28)]" style={{ aspectRatio: "3 / 4" }}>
          {BLOOM_RINGS.map((ring) => (
            <motion.div
              key={ring.clip}
              className="absolute inset-0"
              style={{ clipPath: ring.clip, transformOrigin: "50% 78%" }}
              initial={false}
              animate={{ scale: opened || reduced ? 1 : ring.scale }}
              transition={{ duration: reduced ? 0.35 : 1.25, delay: opened && !reduced ? ring.delay : 0, ease: CINEMA }}
            >
              <Photo src={photo} className="absolute inset-0 h-full w-full object-cover" pos="50% 72%" />
            </motion.div>
          ))}
          <motion.div
            className="absolute inset-0"
            style={{ transformOrigin: "52% 82%" }}
            initial={false}
            animate={{ scale: opened || reduced ? 1 : 2.05 }}
            transition={{ duration: reduced ? 0.4 : 1.7, ease: CINEMA }}
          >
            <Photo src={photo} className="absolute inset-0 h-full w-full object-cover" />
          </motion.div>

          <motion.div
            className="@container absolute left-1/2 top-[48%] z-10 w-[46%] -translate-x-1/2 -translate-y-1/2 text-center"
            initial={false}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{ delay: opened ? (reduced ? 0.08 : 1.35) : 0, duration: 0.8, ease: CINEMA }}
          >
            <Couple first={first} second={second} nameClass={nameClass} color={theme.ink} gold={theme.accent} stacked />
          </motion.div>
        </div>

        <div className="h-4">{stage === "closed" && <Prompt color={theme.ink} label="Touch the bloom" />}</div>
      </motion.div>
      <Wash open={opened} color={theme.paper} delay={reduced ? 0.15 : 2.7} />
    </button>
  );
}

function seeded(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const SPARKS = Array.from({ length: 18 }, (_, i) => ({
  left: (18 + seeded(i + 1) * 64).toFixed(2),
  top: (10 + seeded(i + 80) * 36).toFixed(2),
  size: (1.2 + seeded(i + 160) * 1.8).toFixed(2),
  delay: (seeded(i + 240) * 2.8).toFixed(2),
}));

/** Deckled night card on a soft tabletop atmosphere — not a rectangular photo crop. Touch the north star. */
export function StarlightOpening({ theme, first, second, nameClass, className, onTap, onDone, artwork }: OpeningProps) {
  const { stage, opened, trigger, reduced } = useCinema(onTap, onDone, 3600);
  const photo = artwork?.backdrop ?? COVERS.etoile;
  const card = artwork?.story ?? COVERS.etoileCard;
  const gold = theme.line;

  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Touch the star"
      className={`relative block w-full overflow-hidden ${className}`}
      style={{ background: theme.stage }}
    >
      <motion.div
        className="absolute inset-0"
        animate={opened && !reduced ? { scale: 1.08, opacity: 0.55 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 2, ease: CINEMA }}
      >
        <Photo src={photo} className="absolute inset-0 h-full w-full scale-125 object-cover blur-[26px] brightness-[0.62] saturate-[1.08]" pos="42% 60%" />
      </motion.div>
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 70% 55% at 50% 42%, rgba(80,55,120,0.28) 0%, transparent 70%),
            linear-gradient(180deg, ${theme.stage}40 0%, ${theme.stage}22 45%, ${theme.stage}aa 100%)
          `,
        }}
      />

      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-5 pb-10 pt-8"
        style={{ transformOrigin: "50% 32%", perspective: "1400px" }}
        animate={
          opened && !reduced
            ? { scale: 1.48, y: "12%" }
            : stage === "pressing"
              ? { scale: 0.985 }
              : stage === "closed" && !reduced
                ? { scale: [1, 1.01, 1], rotateZ: [0, -0.4, 0.3, 0] }
                : { scale: 1 }
        }
        transition={
          opened
            ? { duration: 2.15, ease: CINEMA }
            : stage === "pressing"
              ? { duration: 0.28 }
              : { duration: 13, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <motion.p
          className="font-sans text-[9px] uppercase tracking-[0.46em]"
          style={{ color: gold, textShadow: "0 1px 14px rgba(8,4,20,0.7)" }}
          animate={{ opacity: opened ? 0 : 0.92 }}
          transition={{ duration: 0.45 }}
        >
          Sous les étoiles
        </motion.p>

        <div
          className="relative"
          style={{
            width: "min(78vw, 22rem, calc(min(70dvh, 640px) * 0.62))",
            filter: "drop-shadow(0 28px 36px rgba(4,2,14,0.55)) drop-shadow(0 2px 8px rgba(0,0,0,0.35))",
          }}
        >
          <Photo src={card} className="relative block h-auto w-full select-none object-contain" />

          {SPARKS.slice(0, 12).map((spark, i) => (
            <motion.span
              key={i}
              className="pointer-events-none absolute rounded-full"
              style={{
                left: `${18 + Number(spark.left) * 0.55}%`,
                top: `${8 + Number(spark.top) * 0.35}%`,
                width: `${spark.size}px`,
                height: `${spark.size}px`,
                background: gold,
                boxShadow: `0 0 7px ${gold}`,
              }}
              animate={opened ? { opacity: 0, scale: 1.8 } : { opacity: [0.15, 0.75, 0.15] }}
              transition={
                opened
                  ? { duration: 0.75, ease: CINEMA }
                  : { duration: 3.4, repeat: Infinity, delay: Number(spark.delay), ease: "easeInOut" }
              }
            />
          ))}

          <motion.div
            className="pointer-events-none absolute left-[46%] top-[22%] h-[4.5rem] w-[4.5rem] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: `radial-gradient(circle, ${gold}d0 0%, ${gold}55 28%, transparent 68%)` }}
            animate={
              opened
                ? { scale: reduced ? 2.4 : 9, opacity: reduced ? 0.35 : [0.75, 1, 0.06] }
                : { scale: [1, 1.18, 1], opacity: [0.55, 1, 0.55] }
            }
            transition={opened ? { duration: 1.55, ease: CINEMA } : { duration: 2.7, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.div
            className="@container absolute inset-x-[14%] top-[58%] z-10 -translate-y-1/2 text-center"
            initial={false}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ delay: opened ? (reduced ? 0.08 : 0.9) : 0, duration: 0.9, ease: CINEMA }}
          >
            <Couple first={first} second={second} nameClass={nameClass} color="#2A2420" gold={gold} stacked />
          </motion.div>
        </div>

        <div className="h-4">{stage === "closed" && <Prompt color={theme.stageInk} label="Touch the star" />}</div>
      </motion.div>

      <Wash open={opened} color={theme.paper} delay={reduced ? 0.15 : 2.65} />
    </button>
  );
}

/** The original morning sky. Soft-masked layers of the photograph drift, then part. */
export function CloudsOpening({ theme, first, second, nameClass, className, onTap, onDone, artwork }: OpeningProps) {
  const { stage, opened, trigger, reduced } = useCinema(onTap, onDone, 3600);
  const photo = artwork?.backdrop ?? COVERS.celeste;

  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Part the clouds"
      className={`relative block w-full overflow-hidden ${className}`}
      style={{ background: theme.stage }}
    >
      <motion.div
        className="absolute inset-0"
        animate={opened && !reduced ? { scale: 1.12 } : { scale: 1 }}
        transition={{ duration: 2.1, ease: CINEMA }}
      >
        <Photo src={photo} className="absolute inset-0 h-full w-full object-cover" pos="50% 48%" />
      </motion.div>

      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          className="absolute inset-0"
          style={{
            WebkitMaskImage:
              side === "left"
                ? "linear-gradient(90deg, #000 0%, #000 46%, transparent 68%)"
                : "linear-gradient(90deg, transparent 32%, #000 54%, #000 100%)",
            maskImage:
              side === "left"
                ? "linear-gradient(90deg, #000 0%, #000 46%, transparent 68%)"
                : "linear-gradient(90deg, transparent 32%, #000 54%, #000 100%)",
          }}
          animate={
            reduced
              ? { opacity: opened ? 0 : 1 }
              : opened
                ? { x: side === "left" ? "-22%" : "22%", opacity: 0.2 }
                : { x: side === "left" ? [0, -4, 0] : [0, 5, 0] }
          }
          transition={
            opened
              ? { duration: side === "left" ? 1.7 : 2.05, ease: CINEMA }
              : { duration: side === "left" ? 16 : 21, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <Photo src={photo} className="absolute inset-0 h-full w-full scale-110 object-cover" pos={side === "left" ? "28% 52%" : "72% 46%"} />
        </motion.div>
      ))}

      <motion.div
        className="absolute left-1/2 top-[48%] h-[55vmin] w-[55vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(255,236,210,0.72) 0%, rgba(223,152,115,0.18) 48%, transparent 72%)" }}
        animate={{ scale: opened ? (reduced ? 1.2 : 2) : 1, opacity: opened ? 0.9 : 0.28 }}
        transition={{ duration: reduced ? 0.4 : 1.9, ease: CINEMA }}
      />

      <motion.div
        className="@container absolute inset-0 z-10 flex flex-col items-center justify-center px-6"
        initial={false}
        animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ delay: opened ? (reduced ? 0.08 : 1.05) : 0, duration: 0.9, ease: CINEMA }}
      >
        <p className="mb-3 font-sans text-[9px] uppercase tracking-[0.46em]" style={{ color: theme.muted }}>
          Above the valley
        </p>
        <Couple first={first} second={second} nameClass={nameClass} color={theme.ink} gold={theme.accent} />
      </motion.div>

      {stage === "closed" && (
        <div className="absolute inset-x-0 bottom-[8%] z-20 flex justify-center">
          <Prompt color={theme.ink} label="Tap to part the clouds" />
        </div>
      )}
      <Wash open={opened} color={theme.paper} delay={reduced ? 0.15 : 2.7} />
    </button>
  );
}

/** Oxblood lacquered doors from the original photograph, opening like Château onto candlelight. */
export function ImperialOpening({ theme, first, second, nameClass, className, onTap, onDone, artwork }: OpeningProps) {
  const { stage, opened, trigger, reduced } = useCinema(onTap, onDone, 3600);
  const photo = artwork?.backdrop ?? COVERS.imperial;

  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Open the doors"
      className={`relative block w-full overflow-hidden ${className}`}
      style={{ background: theme.stage }}
    >
      <Photo src={photo} className="absolute inset-0 h-full w-full scale-110 object-cover blur-[8px]" pos="50% 40%" />
      <div className="absolute inset-0" style={{ background: `${theme.stage}d0` }} />
      <motion.div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 52%, rgba(241,222,170,0.55) 0%, rgba(185,138,94,0.12) 36%, transparent 70%)" }}
        animate={{ opacity: opened ? 0.85 : 0.2 }}
        transition={{ duration: reduced ? 0.4 : 1.8, ease: CINEMA }}
      />

      <motion.div
        className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 px-4"
        style={{ transformOrigin: "50% 55%" }}
        animate={opened && !reduced ? { scale: 2.25, opacity: 0 } : stage === "pressing" ? { scale: 0.985, opacity: 1 } : { scale: 1, opacity: 1 }}
        transition={opened ? { delay: 1.75, duration: 1.45, ease: [0.5, 0, 0.6, 1] } : { duration: 0.3 }}
      >
        <p className="font-sans text-[9px] uppercase tracking-[0.46em]" style={{ color: theme.line }}>
          Le grand salon
        </p>

        <div className="relative h-[min(68%,560px)] w-auto max-w-[86%] overflow-hidden shadow-[0_40px_70px_-20px_rgba(20,8,10,0.65)]" style={{ aspectRatio: "3 / 4.15", perspective: "1500px" }}>
          <Photo src={photo} className="absolute inset-0 h-full w-full object-cover" />
          <motion.div
            className="absolute inset-0"
            style={{ background: "radial-gradient(ellipse at 50% 58%, rgba(255,236,200,0.9) 0%, rgba(241,222,170,0.25) 38%, transparent 70%)" }}
            animate={{ opacity: opened ? 0.9 : 0 }}
            transition={{ delay: 0.55, duration: 1.3 }}
          />
          <motion.div
            className="absolute inset-0 z-[4] flex flex-col items-center justify-center px-6 text-center"
            initial={false}
            animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 12 }}
            transition={{ delay: opened ? (reduced ? 0.08 : 1.1) : 0, duration: 0.85, ease: CINEMA }}
          >
            <Couple first={first} second={second} nameClass={nameClass} color={theme.stageInk} gold={theme.line} />
          </motion.div>
          {(["left", "right"] as const).map((side) => (
            <SplitLeaf key={side} src={photo} side={side} opened={opened} reduced={reduced} idle={stage === "closed"} pos="50%" />
          ))}
        </div>

        <div className="h-4">{stage === "closed" && <Prompt color={theme.stageInk} label="Tap the doors" />}</div>
      </motion.div>
      <Wash open={opened} color={theme.paper} delay={reduced ? 0.15 : 2.65} />
    </button>
  );
}
