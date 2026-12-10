"use client";

import { createContext, useContext, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

/**
 * The element that scrolls the invitation. In the editor's phone preview this is the preview
 * frame rather than the window, so scroll-linked effects must measure against it.
 */
export const ScrollRootContext = createContext<React.RefObject<HTMLElement | null> | null>(null);

export function useSectionProgress(offset: ["start end", "end start"] | ["start 0.85", "end 0.6"] = ["start end", "end start"]) {
  const ref = useRef<HTMLDivElement>(null);
  const container = useContext(ScrollRootContext);
  const { scrollYProgress } = useScroll({ target: ref, container: container ?? undefined, offset });
  return [ref, scrollYProgress] as const;
}

/** Moves its children at a different speed from the page; positive speed drifts down as you scroll. */
export function Parallax({
  children,
  speed = 0.2,
  className,
  style,
}: {
  children: React.ReactNode;
  speed?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const reduced = useReducedMotion();
  const [ref, progress] = useSectionProgress();
  const distance = reduced ? 0 : speed * 100;
  const y = useTransform(progress, [0, 1], [`${-distance}%`, `${distance}%`]);
  return (
    <div ref={ref} className={className} style={style}>
      <motion.div className="h-full w-full" style={{ y }}>
        {children}
      </motion.div>
    </div>
  );
}

/** A vertical line that draws itself as the section scrolls past. */
export function ScrollLine({ progress, color, className }: { progress: MotionValue<number>; color: string; className?: string }) {
  const scaleY = useTransform(progress, [0, 1], [0, 1]);
  return (
    <motion.span
      aria-hidden
      className={`absolute w-px origin-top ${className ?? ""}`}
      style={{ background: color, scaleY }}
    />
  );
}
