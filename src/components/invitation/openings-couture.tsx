"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { OpeningProps } from "./openings";
import { Bow, Drift, gingham, shade } from "./motion/ornaments";

const CINEMA = [0.65, 0, 0.25, 1] as const;
const DOORS = "/templates/royal-chateau-doors.jpg";
/** Same doors with the bow and card lifted off, so the leaves can part without slicing them. */
const DOOR_LEAVES = "/templates/royal-chateau-doors-open.jpg";
/** Bow, handle, and card, so they can lift away before the doors swing. */
const DOOR_BOW = "/templates/royal-chateau-bow.webp";

function firstName(value: string) {
  return value.trim().split(/\s+/)[0] ?? value;
}

function Prompt({ color, label }: { color: string; label: string }) {
  return (
    <motion.span
      animate={{ opacity: [0.55, 1, 0.55] }}
      transition={{ duration: 2.4, repeat: Infinity }}
      className="font-sans text-[10px] uppercase tracking-[0.34em]"
      style={{ color, textShadow: "0 1px 0 rgba(255,248,236,0.8), 0 0 14px rgba(255,244,226,0.85)" }}
    >
      {label}
    </motion.span>
  );
}

function useCinema(onTap: () => void, onDone: () => void, duration = 3600, press = 380) {
  const reduced = Boolean(useReducedMotion());
  const [stage, setStage] = useState<"closed" | "pressing" | "open">("closed");
  function trigger() {
    if (stage !== "closed") return;
    onTap();
    if (!reduced && press <= 0) {
      setStage("open");
    } else {
      setStage("pressing");
      window.setTimeout(() => setStage("open"), reduced ? 40 : press);
    }
    window.setTimeout(onDone, reduced ? 720 : duration);
  }
  return { stage, opened: stage === "open", trigger, reduced };
}

function Couple({
  first,
  second,
  nameClass,
  color,
  gold,
}: {
  first: string;
  second: string;
  nameClass: string;
  color: string;
  gold: string;
}) {
  return (
    <div className="text-center" style={{ color }}>
      <p className={`${nameClass} text-[clamp(2.6rem,11vw,4.6rem)] leading-[1.05]`} style={{ WebkitTextStroke: "0.45px currentColor" }}>
        {firstName(first)}
      </p>
      {second.trim() && (
        <>
          <p className="my-1 font-serif text-3xl italic leading-none" style={{ color: gold }}>
            &amp;
          </p>
          <p className={`${nameClass} text-[clamp(2.6rem,11vw,4.6rem)] leading-[1.05]`} style={{ WebkitTextStroke: "0.45px currentColor" }}>
            {firstName(second)}
          </p>
        </>
      )}
    </div>
  );
}

/** Photographic cream limestone doors — the bow lifts, then each leaf swings on its hinge. */
export function ChateauOpening({ theme, first, second, nameClass, className, onTap, onDone, artwork }: OpeningProps) {
  const { stage, opened, trigger, reduced } = useCinema(onTap, onDone, 4100, 0);
  const doors = DOORS;
  const beyond = artwork?.story ?? "/invitations/chateau-garden.jpg";
  const gold = theme.line;
  const doorPos = "50% 48%";
  const swinging = opened && !reduced;

  return (
    <button
      type="button"
      onClick={trigger}
      aria-label="Open the château doors"
      className={`relative block w-full overflow-hidden ${className}`}
      style={{ background: "#1a1612" }}
    >
      {/* Beyond the doors: garden atmosphere */}
      <motion.div
        className="absolute inset-0"
        animate={swinging ? { scale: 1.03 } : { scale: 1 }}
        transition={{ duration: 1.8, ease: [0.22, 0.61, 0.36, 1] }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={beyond} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 40%" }} />
      </motion.div>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 60% at 50% 48%, rgba(255,236,200,0.45) 0%, rgba(240,210,160,0.12) 42%, rgba(20,16,12,0.35) 100%)",
        }}
      />

      {/* Leaves stay decoded under the closed photograph, then swing after the bow has cleared. */}
      <div className="absolute inset-0 z-10" style={{ perspective: "1280px", perspectiveOrigin: "50% 46%" }}>
        {(["left", "right"] as const).map((side) => (
          <motion.div
            key={side}
            data-door={side}
            className="absolute top-0 h-full w-1/2"
            style={{
              left: side === "left" ? 0 : "50%",
              transformOrigin: side === "left" ? "left center" : "right center",
              transformStyle: "preserve-3d",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
            initial={false}
            animate={
              reduced
                ? { opacity: opened ? 0 : 1, rotateY: 0 }
                : { rotateY: swinging ? (side === "left" ? -62 : 62) : 0, opacity: 1 }
            }
            transition={
              reduced
                ? { duration: 0.35 }
                : { delay: swinging ? 0.48 : 0, duration: 1.12, ease: [0.33, 0.02, 0.18, 1] }
            }
          >
            <div className="absolute inset-0 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={DOOR_LEAVES}
                alt=""
                className="pointer-events-none absolute top-0 h-full max-w-none select-none object-cover"
                style={{
                  width: "200%",
                  left: side === "left" ? 0 : "-100%",
                  objectPosition: doorPos,
                }}
              />
            </div>
            <motion.span
              aria-hidden
              className={`pointer-events-none absolute inset-y-0 w-[6px] ${side === "left" ? "right-0" : "left-0"}`}
              initial={false}
              animate={{ opacity: swinging ? 1 : 0 }}
              transition={{ delay: swinging ? 0.52 : 0, duration: 0.25 }}
              style={{
                background:
                  side === "left"
                    ? "linear-gradient(90deg, rgba(92,68,42,0.05), rgba(62,44,26,0.55))"
                    : "linear-gradient(270deg, rgba(92,68,42,0.05), rgba(62,44,26,0.55))",
              }}
            />
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-0"
              initial={false}
              animate={{ opacity: swinging ? 1 : 0 }}
              transition={{ delay: swinging ? 0.62 : 0, duration: 0.4 }}
              style={{
                background:
                  side === "left"
                    ? "linear-gradient(90deg, rgba(40,26,14,0.08), rgba(40,26,14,0.28))"
                    : "linear-gradient(270deg, rgba(40,26,14,0.08), rgba(40,26,14,0.28))",
              }}
            />
          </motion.div>
        ))}
      </div>

      {/* Bow and card lift off the leaves, then the doors can swing. */}
      <motion.img
        src={DOOR_BOW}
        alt=""
        className="pointer-events-none absolute inset-0 z-[12] h-full w-full select-none object-cover"
        style={{ objectPosition: doorPos }}
        initial={false}
        animate={opened ? { opacity: 0, y: reduced ? 0 : -36, scale: reduced ? 1 : 1.03 } : { opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: opened && !reduced ? 0.08 : 0, duration: reduced ? 0.2 : 0.46, ease: [0.22, 0.61, 0.36, 1] }}
      />

      {/* Flat closed doors stay until the tap, then give way to the matching leaves. */}
      <motion.img
        src={doors}
        alt=""
        className="pointer-events-none absolute inset-0 z-[13] h-full w-full select-none object-cover"
        style={{ objectPosition: doorPos }}
        initial={false}
        animate={{ opacity: opened ? 0 : 1 }}
        transition={{ duration: reduced ? 0.16 : 0.12, ease: "linear" }}
      />

      <div
        className="pointer-events-none absolute inset-0 z-[14]"
        style={{
          background: "linear-gradient(180deg, rgba(40,28,16,0.1) 0%, transparent 10%, transparent 90%, rgba(40,28,16,0.16) 100%)",
        }}
      />

      <motion.p
        className="absolute inset-x-0 top-[max(1.1rem,env(safe-area-inset-top))] z-20 px-4 text-center font-serif text-[13px] italic tracking-[0.08em] sm:text-sm"
        style={{ color: "#3C2E22", textShadow: "0 1px 0 rgba(255,248,236,0.85), 0 0 16px rgba(255,244,226,0.9)" }}
        animate={{ opacity: opened ? 0 : 0.95 }}
        transition={{ duration: 0.35 }}
      >
        Vous êtes cordialement invités
      </motion.p>

      <motion.div
        className="absolute inset-x-0 top-[48%] z-20 flex -translate-y-1/2 justify-center px-5"
        initial={false}
        animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 8 }}
        transition={{ delay: opened ? (reduced ? 0.05 : 1.2) : 0, duration: 0.5, ease: CINEMA }}
      >
        <div
          className="@container w-full text-center"
          style={{
            maxWidth: "min(82vw, 24rem)",
            textShadow: "0 2px 18px rgba(255,240,210,0.7), 0 1px 2px rgba(40,24,8,0.25)",
          }}
        >
          <Couple first={first} second={second} nameClass={nameClass} color="#2A2218" gold={gold} />
        </div>
      </motion.div>

      <motion.div
        className="absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-20 flex justify-center"
        animate={{ opacity: stage === "closed" ? 1 : 0 }}
        transition={{ duration: 0.25 }}
      >
        <Prompt color="#3C2E22" label="Tap the doors to open" />
      </motion.div>

      <motion.div
        className="pointer-events-none absolute inset-0 z-40"
        style={{ background: theme.paper }}
        initial={{ opacity: 0 }}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={{ delay: opened ? (reduced ? 0.15 : 3.15) : 0, duration: 0.7, ease: [0.45, 0.05, 0.2, 1] }}
      />
    </button>
  );
}

function useStages<T extends string>(initial: T) {
  const [stage, setStage] = useState<T>(initial);
  return [stage, setStage] as const;
}

/** A gingham-lined envelope tied with a satin bow. Untie the bow and the card rises out. */
export function RibbonOpening({ theme, first, second, nameClass, className, onTap, onDone }: OpeningProps) {
  const [stage, setStage] = useStages<"closed" | "untie" | "open">("closed");
  const [flapBehind, setFlapBehind] = useState(false);
  const pink = theme.line;
  const title = second.trim() ? `${firstName(first)} & ${firstName(second)}` : `${firstName(first)}’s`;

  function open() {
    if (stage !== "closed") return;
    setStage("untie");
    onTap();
    window.setTimeout(() => setStage("open"), 750);
    window.setTimeout(() => setFlapBehind(true), 1150);
    window.setTimeout(onDone, 3300);
  }

  const opened = stage === "open";
  const ribbonBand = `linear-gradient(90deg, ${shade(pink, -0.12)}, ${shade(pink, 0.4)} 35%, ${pink} 65%, ${shade(pink, -0.14)})`;

  return (
    <button
      type="button"
      onClick={open}
      aria-label="Untie the ribbon"
      className={`relative block w-full overflow-hidden ${className}`}
      style={{ background: theme.stage }}
    >
      <Drift kind="petal" colors={[pink, shade(pink, 0.35), "#FBE3D6", "#F6CDB8"]} count={10} />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6">
        <p className="font-sans text-[9px] uppercase tracking-[0.42em]" style={{ color: theme.muted }}>
          {title} invitation
        </p>
        <div
          className="relative w-[min(86%,380px)] overflow-hidden shadow-[0_28px_50px_-20px_rgba(80,40,50,0.35)]"
          style={{ aspectRatio: "5 / 3.4", ...gingham(pink, 22) }}
        >
          <motion.div
            className="absolute inset-x-[8%] bottom-[10%] top-[18%] flex items-center justify-center bg-[#FFF9F4] px-4 text-center shadow-[0_10px_24px_-12px_rgba(60,30,40,0.35)]"
            style={{ transformOrigin: "50% 100%" }}
            animate={opened ? { y: "-118%", rotateX: 0 } : { y: "0%", rotateX: 6 }}
            transition={{ delay: opened ? 0.35 : 0, duration: 1.4, ease: [0.16, 0.72, 0.2, 1] }}
          >
            <p className={`${nameClass} text-2xl`} style={{ color: theme.ink }}>
              {firstName(first)}
              {second.trim() && (
                <>
                  <span className="mx-1 font-serif italic" style={{ color: pink }}>
                    &amp;
                  </span>
                  {firstName(second)}
                </>
              )}
            </p>
          </motion.div>
          <motion.div
            className="absolute inset-x-0 top-0 h-[42%]"
            style={{
              zIndex: flapBehind ? 1 : 4,
              background: `linear-gradient(180deg, ${shade(pink, 0.45)}, ${shade(pink, 0.1)})`,
              clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 68%, 0 100%)",
              transformOrigin: "50% 0%",
            }}
            animate={{ rotateX: opened ? -150 : 0 }}
            transition={{ delay: opened ? 0.2 : 0, duration: 1.05, ease: CINEMA }}
          />
          <div className="absolute inset-x-0 top-[38%] z-10 h-3" style={{ background: ribbonBand }} />
          <div className="absolute left-1/2 top-[30%] z-20 w-[46%] -translate-x-1/2">
            <Bow color={pink} untied={stage !== "closed"} className="h-auto w-full" />
          </div>
        </div>
        <div className="h-4">{stage === "closed" && <Prompt color={theme.stageInk} label="Untie the bow" />}</div>
      </div>
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.paper }}
        initial={{ opacity: 0 }}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={{ delay: 2.4, duration: 0.8 }}
      />
    </button>
  );
}
