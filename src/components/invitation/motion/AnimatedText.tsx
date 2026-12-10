"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";

type Tag = "p" | "h1" | "h2" | "h3" | "span";

const TAGS = {
  p: motion.p,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  span: motion.span,
};

const PIECE: Record<"rise" | "bounce" | "ink", Variants> = {
  rise: {
    hidden: { opacity: 0, y: "0.5em", filter: "blur(6px)" },
    shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: [0.2, 0.65, 0.3, 1] } },
  },
  bounce: {
    hidden: { opacity: 0, y: "0.6em", scale: 0.6, rotate: -8 },
    shown: { opacity: 1, y: 0, scale: 1, rotate: 0, transition: { type: "spring", stiffness: 420, damping: 16 } },
  },
  ink: {
    hidden: { opacity: 0, filter: "blur(10px)", letterSpacing: "0.12em" },
    shown: { opacity: 1, filter: "blur(0px)", letterSpacing: "0em", transition: { duration: 1.1, ease: "easeOut" } },
  },
};

/**
 * Staggers a line of text in by word or by letter. Words are kept unbroken so letter mode
 * wraps like normal text, and screen readers get the plain sentence.
 */
export function AnimatedText({
  text,
  as = "p",
  by = "word",
  effect = "rise",
  delay = 0,
  stagger,
  onView = true,
  className,
  style,
}: {
  text: string;
  as?: Tag;
  by?: "word" | "letter";
  effect?: keyof typeof PIECE;
  delay?: number;
  stagger?: number;
  /** Animate when scrolled into view; otherwise animate on mount. */
  onView?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const reduced = useReducedMotion();
  const Component = TAGS[as];
  const words = text.split(/(\s+)/);
  const container: Variants = {
    hidden: {},
    shown: { transition: { delayChildren: delay, staggerChildren: stagger ?? (by === "letter" ? 0.045 : 0.07) } },
  };
  const trigger = onView
    ? { whileInView: "shown", viewport: { once: true, amount: 0.4 } }
    : { animate: "shown" };

  if (reduced) {
    const Plain = as;
    return (
      <Plain className={className} style={style}>
        {text}
      </Plain>
    );
  }

  return (
    <Component className={className} style={style} aria-label={text} variants={container} initial="hidden" {...trigger}>
      {words.map((word, w) => {
        if (/^\s+$/.test(word)) return <span key={w}> </span>;
        if (by === "word") {
          return (
            <motion.span key={w} aria-hidden className="inline-block" variants={PIECE[effect]}>
              {word}
            </motion.span>
          );
        }
        return (
          <span key={w} aria-hidden className="inline-block whitespace-nowrap">
            {Array.from(word).map((letter, l) => (
              <motion.span key={l} className="inline-block" variants={PIECE[effect]}>
                {letter}
              </motion.span>
            ))}
          </span>
        );
      })}
    </Component>
  );
}
