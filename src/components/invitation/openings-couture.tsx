"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { OpeningProps } from "./openings";
import { Bow, Drift, WaxSeal, gingham, shade } from "./motion/ornaments";

const CINEMA = [0.65, 0, 0.25, 1] as const;

function firstName(value: string) {
  return value.trim().split(/\s+/)[0] ?? value;
}

function initials(first: string, second: string) {
  return `${first.trim()[0] ?? ""}${second.trim()[0] ?? ""}`.toUpperCase();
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

function useStages<T extends string>(initial: T) {
  const [stage, setStage] = useState<T>(initial);
  return [stage, setStage] as const;
}

const GOLD_BAR = "linear-gradient(90deg, #8E6A30, #F1DEAA 45%, #B48A45 70%, #7E5C27)";

function Rosette({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden fill="none" stroke={color} strokeWidth="1.1">
      <circle cx="20" cy="20" r="4" fill={color} fillOpacity="0.35" />
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx="20" cy="10.5" rx="3.2" ry="7" transform={`rotate(${i * 45} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="17" strokeOpacity="0.6" />
    </svg>
  );
}

function Door({ side, gold }: { side: "left" | "right"; gold: string }) {
  const inner = side === "left" ? "-12px" : "12px";
  const moulding: React.CSSProperties = {
    border: `1.5px solid ${gold}`,
    boxShadow: `inset 0 0 0 5px #F7EFE2, inset 0 0 0 6px ${gold}88, 0 1px 0 rgba(255,255,255,0.8)`,
  };
  return (
    <div
      className="absolute inset-0"
      style={{
        background: "linear-gradient(180deg, #FCF7EE 0%, #F1E6D4 55%, #E6D6BE 100%)",
        boxShadow: `inset ${inner} 0 22px rgba(90,62,28,0.18), inset 0 0 0 1px rgba(150,118,70,0.3)`,
      }}
    >
      <div className="absolute inset-x-[15%] top-[17%] h-[39%] rounded-t-[999px]" style={moulding}>
        <div className="absolute left-1/2 top-[30%] h-[24%] w-[46%] -translate-x-1/2">
          <Rosette color={gold} />
        </div>
      </div>
      <div className="absolute inset-x-[15%] top-[61%] bottom-[7%]" style={moulding}>
        <div className="absolute inset-[22%] border" style={{ borderColor: `${gold}66` }} />
      </div>
      <div
        className={`absolute top-[47%] h-[13%] w-[5px] rounded-full ${side === "left" ? "right-[9%]" : "left-[9%]"}`}
        style={{ background: GOLD_BAR, boxShadow: "0 2px 4px rgba(60,40,10,0.35)" }}
      />
    </div>
  );
}

/** Grand limestone arch, carved double doors and a wax seal across the seam. */
export function ChateauOpening({ theme, first, second, nameClass, className, onTap, onDone, artwork }: OpeningProps) {
  const [stage, setStage] = useStages<"closed" | "pressing" | "open">("closed");
  const gold = theme.line;
  const monogram = initials(first, second);

  function open() {
    if (stage !== "closed") return;
    setStage("pressing");
    onTap();
    window.setTimeout(() => setStage("open"), 360);
    window.setTimeout(onDone, 3400);
  }

  const opened = stage === "open";

  return (
    <button
      type="button"
      onClick={open}
      aria-label="Break the wax seal and open the doors"
      className={`relative block w-full overflow-hidden ${className}`}
      style={{ background: theme.stage }}
    >
      {artwork?.story && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={artwork.story} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover blur-[3px]" />
      )}
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(180deg, ${theme.paper}d9 0%, ${theme.paper}99 45%, ${theme.paper}e6 100%)` }}
      />
      <Drift kind="petal" colors={["#F2B8B5", "#F6CDB8", "#EAA8B4", "#FBE3D6"]} count={14} />

      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-4 pt-2"
        style={{ transformOrigin: "50% 58%" }}
        animate={opened ? { scale: 2.6, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={opened ? { delay: 1.75, duration: 1.5, ease: [0.5, 0, 0.6, 1] } : { duration: 0.3 }}
      >
        <div className="text-center" style={{ color: theme.stageInk }}>
          <p className="font-sans text-[9px] uppercase tracking-[0.46em]" style={{ color: gold }}>
            Vous êtes cordialement invités
          </p>
          <p className={`${nameClass} mt-2 text-3xl leading-tight sm:text-4xl`}>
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
        </div>

        <div className="relative shrink-0" style={{ height: "min(60%, 560px)", aspectRatio: "3 / 4.4", maxWidth: "76%" }}>
          <div
            className="absolute -inset-[14px] rounded-t-[999px]"
            style={{
              background: "linear-gradient(160deg, #F7F0E4 0%, #E7D9C3 50%, #D6C3A6 100%)",
              boxShadow: "0 40px 70px -20px rgba(70,45,20,0.45), inset 0 2px 0 rgba(255,255,255,0.8)",
            }}
          />
          <div className="absolute -inset-[7px] rounded-t-[999px] border-[1.5px]" style={{ borderColor: gold }} />
          <div
            className="absolute -top-[30px] left-1/2 h-9 w-9 -translate-x-1/2 rotate-45 border-[1.5px]"
            style={{ borderColor: gold, background: "linear-gradient(135deg, #F7F0E4, #E2D2B8)" }}
          />
          <div className="absolute inset-0 overflow-hidden rounded-t-[999px]" style={{ perspective: "1500px" }}>
            {artwork?.backdrop && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={artwork.backdrop} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_40%]" />
            )}
            <motion.div
              className="absolute inset-0"
              style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(255,247,226,0.95) 0%, rgba(255,236,200,0.35) 40%, transparent 70%)" }}
              initial={{ opacity: 0.9 }}
              animate={{ opacity: opened ? 0 : 0.9 }}
              transition={{ delay: 0.6, duration: 1.4 }}
            />
            {(["left", "right"] as const).map((side) => (
              <motion.div
                key={side}
                className={`absolute inset-y-0 w-1/2 ${side === "left" ? "left-0" : "right-0"}`}
                style={{ transformOrigin: `${side} center`, transformStyle: "preserve-3d" }}
                animate={{ rotateY: opened ? (side === "left" ? -112 : 112) : 0 }}
                transition={{ duration: 1.9, ease: CINEMA }}
              >
                <Door side={side} gold={gold} />
                {opened && (
                  <motion.div
                    className={`absolute top-[52%] h-[84px] w-[84px] -translate-y-1/2 ${side === "left" ? "-right-[42px]" : "-left-[42px]"}`}
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1, rotate: side === "left" ? -9 : 9, x: side === "left" ? -6 : 6 }}
                    transition={{ duration: 0.35 }}
                  >
                    <WaxSeal color={theme.accent} initials={monogram} half={side} className="h-full w-full drop-shadow-[0_6px_8px_rgba(60,20,20,0.35)]" />
                  </motion.div>
                )}
              </motion.div>
            ))}
            {!opened && (
              <motion.div
                className="absolute left-1/2 top-[52%] z-10 -ml-[42px] -mt-[42px] h-[84px] w-[84px]"
                animate={stage === "pressing" ? { scale: 0.9 } : { scale: [1, 1.04, 1] }}
                transition={stage === "pressing" ? { duration: 0.3 } : { duration: 2.6, repeat: Infinity }}
              >
                <WaxSeal color={theme.accent} initials={monogram} className="h-full w-full drop-shadow-[0_6px_8px_rgba(60,20,20,0.35)]" />
              </motion.div>
            )}
          </div>
        </div>

        <div className="h-4">{stage === "closed" && <Prompt color={theme.stageInk} label="Tap the seal to open" />}</div>
      </motion.div>

      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.paper }}
        initial={{ opacity: 0 }}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={{ delay: 2.6, duration: 0.8 }}
      />
    </button>
  );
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
      aria-label="Untie the bow and open the invitation"
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden ${className}`}
      style={gingham(pink, 30)}
    >
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.2) 60%, transparent 80%)" }} />
      <Drift kind="heart" colors={[pink, shade(pink, 0.5), theme.accent]} count={12} rise />

      <div className="relative flex flex-col items-center gap-10">
        <p className="font-sans text-[10px] uppercase tracking-[0.42em]" style={{ color: theme.accent }}>
          Something sweet for you
        </p>

        <motion.div
          className="relative aspect-[4/3] w-[min(80vw,380px)]"
          style={{ perspective: "1200px" }}
          animate={{ y: opened ? 80 : 0 }}
          transition={{ delay: 0.75, duration: 1.1, ease: CINEMA }}
        >
          <div className="absolute inset-0 rounded-md" style={{ background: shade(pink, -0.1), boxShadow: "0 30px 50px -18px rgba(150,60,90,0.45)" }} />

          <motion.div
            className="absolute inset-x-[6%] top-[6%] bottom-[6%] rounded-sm p-[6px] shadow-md"
            style={{ ...gingham(pink, 12), zIndex: 2 }}
            animate={{ y: opened ? "-74%" : "0%" }}
            transition={{ delay: 0.85, duration: 1.1, ease: [0.3, 0, 0.2, 1] }}
          >
            <div className="flex h-full flex-col items-center justify-center bg-white px-3 text-center">
              <p className="font-sans text-[8px] uppercase tracking-[0.38em]" style={{ color: theme.muted }}>
                You’re invited to
              </p>
              <p className={`${nameClass} mt-1 text-4xl leading-tight`} style={{ color: theme.accent }}>
                {title}
              </p>
            </div>
          </motion.div>

          <div
            className="absolute inset-0 rounded-b-md"
            style={{
              zIndex: 3,
              background: `linear-gradient(170deg, ${shade(pink, 0.42)} 0%, ${shade(pink, 0.22)} 100%)`,
              clipPath: "polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)",
            }}
          />
          <motion.div
            className="absolute inset-x-0 top-0 h-[60%] origin-top"
            style={{
              zIndex: flapBehind ? 1 : 4,
              background: `linear-gradient(180deg, ${shade(pink, 0.5)} 0%, ${shade(pink, 0.28)} 100%)`,
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              filter: "drop-shadow(0 4px 6px rgba(150,60,90,0.25))",
            }}
            animate={{ rotateX: opened ? 180 : 0 }}
            transition={{ duration: 0.8, ease: [0.5, 0, 0.3, 1] }}
          />

          {(["top", "bottom"] as const).map((part) => (
            <motion.div
              key={part}
              className={`absolute left-1/2 w-[12%] -translate-x-1/2 ${part === "top" ? "top-0 h-[56%]" : "bottom-0 h-[44%]"}`}
              style={{ zIndex: 5, background: ribbonBand, boxShadow: "0 0 6px rgba(150,60,90,0.25)" }}
              animate={stage === "closed" ? { y: "0%", opacity: 1 } : { y: part === "top" ? "-130%" : "130%", opacity: 0 }}
              transition={{ duration: 0.7, ease: CINEMA, delay: 0.1 }}
            />
          ))}

          <motion.div
            className="absolute left-1/2 top-[54%] w-[66%] -translate-x-1/2 -translate-y-[33%]"
            style={{ zIndex: 6 }}
            whileHover={stage === "closed" ? { rotate: [0, -4, 4, 0], transition: { duration: 0.6 } } : undefined}
          >
            <Bow color={pink} untied={stage !== "closed"} className="h-auto w-full drop-shadow-[0_8px_10px_rgba(150,60,90,0.3)]" />
          </motion.div>
        </motion.div>

        <div className="h-4">{stage === "closed" && <Prompt color={theme.accent} label="Pull the bow" />}</div>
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
