"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

/** Lightens (positive) or darkens (negative) a #RRGGBB colour. */
export function shade(hex: string, amount: number) {
  const value = hex.replace("#", "");
  const channels = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
  const mixed = channels.map((c) =>
    Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount)),
  );
  return `#${mixed.map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, "0")).join("")}`;
}

function useSvgId(prefix: string) {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
}

export function gingham(color: string, size = 26): React.CSSProperties {
  const tint = `color-mix(in srgb, ${color} 42%, transparent)`;
  return {
    backgroundColor: "#FFFFFF",
    backgroundImage: `linear-gradient(90deg, ${tint} 50%, transparent 50%), linear-gradient(${tint} 50%, transparent 50%)`,
    backgroundSize: `${size}px ${size}px`,
  };
}

function pseudoRandom(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const LOOP = "M118 60 C 98 26, 52 4, 26 22 C 6 36, 12 74, 40 86 C 66 96, 98 84, 118 72 Z";
const LOOP_FOLD = "M118 66 C 96 58, 68 60, 42 76 C 70 70, 98 74, 118 73 Z";
const LOOP_SHINE = "M38 30 C 58 18, 86 28, 106 48 C 84 36, 60 30, 38 30 Z";
const TAIL = "M112 74 C 104 110, 86 150, 58 206 L 76 196 L 86 214 C 104 166, 118 120, 126 78 Z";
const TAIL_FOLD = "M118 80 C 112 120, 100 160, 84 206 L 86 214 C 104 166, 118 120, 126 78 Z";
const KNOT = "M106 52 C 112 45, 128 45, 134 52 C 139 62, 139 70, 134 78 C 128 85, 112 85, 106 78 C 101 70, 101 62, 106 52 Z";

/** A satin bow with swaying tails. Set `untied` to make it come apart. */
export function Bow({
  color = "#F2AFC2",
  untied = false,
  sway = true,
  className,
}: {
  color?: string;
  untied?: boolean;
  sway?: boolean;
  className?: string;
}) {
  const id = useSvgId("bow");
  const reduced = useReducedMotion();
  const swaying = sway && !reduced && !untied;
  const ease = [0.6, 0, 0.3, 1] as const;
  return (
    <svg viewBox="0 0 240 220" className={className} aria-hidden overflow="visible">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(color, 0.45)} />
          <stop offset="0.38" stopColor={color} />
          <stop offset="0.7" stopColor={shade(color, -0.16)} />
          <stop offset="1" stopColor={shade(color, 0.12)} />
        </linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={shade(color, -0.12)} />
          <stop offset="0.35" stopColor={shade(color, 0.3)} />
          <stop offset="0.65" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.1)} />
        </linearGradient>
        <radialGradient id={`${id}k`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor={shade(color, 0.4)} />
          <stop offset="1" stopColor={shade(color, -0.18)} />
        </radialGradient>
      </defs>
      {([1, -1] as const).map((side) => (
        <motion.g
          key={`tail${side}`}
          style={{ transformOrigin: side === 1 ? "90% 0%" : "10% 0%" }}
          animate={
            untied
              ? { y: 140, rotate: side * 18, opacity: 0 }
              : swaying
                ? { rotate: [0, side * 3.5, 0, side * -2, 0] }
                : { rotate: 0, y: 0, opacity: 1 }
          }
          transition={untied ? { duration: 0.9, ease, delay: 0.15 } : { duration: 5 + side, repeat: Infinity, ease: "easeInOut" }}
        >
          <g transform={side === -1 ? "translate(240 0) scale(-1 1)" : undefined}>
            <path d={TAIL} fill={`url(#${id}t)`} />
            <path d={TAIL_FOLD} fill={shade(color, -0.2)} opacity="0.35" />
          </g>
        </motion.g>
      ))}
      {([1, -1] as const).map((side) => (
        <motion.g
          key={`loop${side}`}
          style={{ transformOrigin: side === 1 ? "100% 55%" : "0% 55%" }}
          animate={
            untied
              ? { x: side * -90, rotate: side * -35, scale: 0.6, opacity: 0 }
              : swaying
                ? { scale: [1, 1.025, 1], rotate: [0, side * -1.5, 0] }
                : { x: 0, rotate: 0, scale: 1, opacity: 1 }
          }
          transition={untied ? { duration: 0.8, ease } : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <g transform={side === -1 ? "translate(240 0) scale(-1 1)" : undefined}>
            <path d={LOOP} fill={`url(#${id}s)`} />
            <path d={LOOP_FOLD} fill={shade(color, -0.25)} opacity="0.45" />
            <path d={LOOP_SHINE} fill="#FFFFFF" opacity="0.45" />
          </g>
        </motion.g>
      ))}
      <motion.path
        d={KNOT}
        fill={`url(#${id}k)`}
        style={{ transformOrigin: "50% 50%" }}
        animate={untied ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease }}
      />
    </svg>
  );
}

function sealEdge() {
  const points: string[] = [];
  const steps = 72;
  for (let i = 0; i < steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2;
    const radius = 55 + 2.6 * Math.sin(angle * 7) + 1.8 * Math.sin(angle * 13 + 1) + 1.2 * Math.sin(angle * 23 + 2);
    points.push(`${(60 + radius * Math.cos(angle)).toFixed(2)} ${(60 + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return `M${points.join(" L")} Z`;
}

const SEAL_EDGE = sealEdge();
const CRACK = "60,0 56,18 63,34 57,52 64,70 58,88 62,104 60,120";

/** A wax seal with a pressed monogram. `half` renders one side of a seal broken down the middle. */
export function WaxSeal({
  color = "#8E3B46",
  initials,
  half,
  className,
}: {
  color?: string;
  initials: string;
  half?: "left" | "right";
  className?: string;
}) {
  const id = useSvgId("seal");
  const clip = half === "left" ? `0,0 ${CRACK} 0,120` : half === "right" ? `${CRACK} 120,120 120,0` : null;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <defs>
        <radialGradient id={`${id}w`} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor={shade(color, 0.28)} />
          <stop offset="0.55" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.35)} />
        </radialGradient>
        <radialGradient id={`${id}i`} cx="0.6" cy="0.65" r="0.8">
          <stop offset="0" stopColor={shade(color, 0.12)} />
          <stop offset="1" stopColor={shade(color, -0.22)} />
        </radialGradient>
        {clip && (
          <clipPath id={`${id}c`}>
            <polygon points={clip} />
          </clipPath>
        )}
      </defs>
      <g clipPath={clip ? `url(#${id}c)` : undefined}>
        <path d={SEAL_EDGE} fill={`url(#${id}w)`} />
        <circle cx="60" cy="60" r="39" fill={`url(#${id}i)`} />
        <circle cx="60" cy="60" r="39" fill="none" stroke={shade(color, 0.35)} strokeOpacity="0.55" strokeWidth="1.4" />
        <circle cx="60" cy="60" r="34" fill="none" stroke={shade(color, -0.4)} strokeOpacity="0.5" strokeWidth="0.8" />
        <path
          d="M42 84 C 50 80, 56 80, 60 82 C 64 80, 70 80, 78 84"
          fill="none"
          stroke={shade(color, 0.45)}
          strokeOpacity="0.75"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <text
          x="60"
          y="60"
          textAnchor="middle"
          dominantBaseline="middle"
          fill={shade(color, 0.62)}
          stroke={shade(color, -0.45)}
          strokeWidth="0.6"
          paintOrder="stroke"
          style={{ fontFamily: "var(--font-fraunces), Georgia, serif", fontWeight: 500, fontSize: initials.length > 2 ? 19 : 26, letterSpacing: 1 }}
        >
          {initials}
        </text>
        <path d={SEAL_EDGE} fill="none" stroke={shade(color, -0.45)} strokeOpacity="0.35" strokeWidth="1" />
      </g>
      {half && (
        <polyline points={CRACK} fill="none" stroke={shade(color, -0.5)} strokeWidth="1.2" strokeOpacity="0.6" />
      )}
    </svg>
  );
}

/** Horizontal brass lever handle with a satin bow — reads clearly as a luxury door handle. */
export function DoorHandleWithBow({
  gold = "#B8914E",
  ribbon = "#E8C9B4",
  pressing = false,
  released = false,
  className,
}: {
  gold?: string;
  ribbon?: string;
  pressing?: boolean;
  released?: boolean;
  className?: string;
}) {
  const id = useSvgId("handle");
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={`relative ${className ?? ""}`}
      animate={
        pressing
          ? { scale: 0.96, rotate: -8 }
          : released
            ? { scale: 0.9, opacity: 0, rotate: -18, y: 10 }
            : { scale: 1, rotate: 0 }
      }
      transition={{ duration: pressing ? 0.3 : 0.55, ease: [0.65, 0, 0.25, 1] }}
    >
      <svg viewBox="0 0 220 120" className="h-full w-full drop-shadow-[0_14px_18px_rgba(40,25,8,0.45)]" aria-hidden overflow="visible">
        <defs>
          <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="0.35">
            <stop offset="0" stopColor="#FFF0C4" />
            <stop offset="0.2" stopColor={shade(gold, 0.4)} />
            <stop offset="0.45" stopColor={gold} />
            <stop offset="0.7" stopColor={shade(gold, -0.2)} />
            <stop offset="1" stopColor={shade(gold, 0.15)} />
          </linearGradient>
          <linearGradient id={`${id}plate`} x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor="#F6E6B4" />
            <stop offset="0.55" stopColor={shade(gold, -0.05)} />
            <stop offset="1" stopColor={shade(gold, -0.35)} />
          </linearGradient>
          <radialGradient id={`${id}rose`} cx="0.35" cy="0.3" r="0.75">
            <stop offset="0" stopColor="#FFF6D8" />
            <stop offset="0.55" stopColor={shade(gold, 0.1)} />
            <stop offset="1" stopColor={shade(gold, -0.38)} />
          </radialGradient>
        </defs>

        {/* Round escutcheon */}
        <circle cx="110" cy="60" r="22" fill={`url(#${id}plate)`} />
        <circle cx="110" cy="60" r="22" fill="none" stroke="#F8EDCE" strokeWidth="1.3" />
        <circle cx="110" cy="60" r="16.5" fill="none" stroke={shade(gold, -0.28)} strokeOpacity="0.45" strokeWidth="0.9" />
        <circle cx="110" cy="60" r="11" fill={`url(#${id}rose)`} />
        <circle cx="110" cy="60" r="11" fill="none" stroke="#F8EDCE" strokeWidth="0.8" />
        <circle cx="106.5" cy="56.5" r="2.6" fill="#FFF8E8" opacity="0.65" />

        {/* Lever arm */}
        <motion.g
          style={{ transformOrigin: "110px 60px" }}
          animate={
            released
              ? { rotate: -28 }
              : pressing
                ? { rotate: -14 }
                : reduced
                  ? { rotate: 0 }
                  : { rotate: [0, -2.5, 0, 1.8, 0] }
          }
          transition={
            released || pressing
              ? { duration: 0.5, ease: [0.65, 0, 0.25, 1] }
              : { duration: 5, repeat: Infinity, ease: "easeInOut" }
          }
        >
          {/* Left arm */}
          <path
            d="M110 52 C 88 48, 62 46, 42 52 C 34 54, 30 58, 32 64 C 34 70, 42 72, 52 70 C 72 66, 92 64, 110 68 Z"
            fill={`url(#${id}brass)`}
          />
          {/* Right arm */}
          <path
            d="M110 52 C 132 48, 158 46, 178 52 C 186 54, 190 58, 188 64 C 186 70, 178 72, 168 70 C 148 66, 128 64, 110 68 Z"
            fill={`url(#${id}brass)`}
          />
          {/* Top highlight */}
          <path d="M48 56 C 78 50, 142 50, 172 56" fill="none" stroke="#FFF8E8" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
          {/* Ornate tips */}
          <circle cx="36" cy="60" r="7.5" fill={`url(#${id}rose)`} />
          <circle cx="36" cy="60" r="7.5" fill="none" stroke="#F8EDCE" strokeWidth="0.9" />
          <circle cx="184" cy="60" r="7.5" fill={`url(#${id}rose)`} />
          <circle cx="184" cy="60" r="7.5" fill="none" stroke="#F8EDCE" strokeWidth="0.9" />
          <circle cx="34" cy="58" r="1.8" fill="#FFF8E8" opacity="0.55" />
          <circle cx="182" cy="58" r="1.8" fill="#FFF8E8" opacity="0.55" />
        </motion.g>
      </svg>

      <div className="pointer-events-none absolute left-1/2 top-[-28%] w-[70%] -translate-x-1/2">
        <Bow color={ribbon} untied={released || pressing} sway={!pressing && !released} className="h-auto w-full" />
      </div>
    </motion.div>
  );
}

/** A symmetrical gold flourish that draws itself in. */
export function Flourish({ color, className, delay = 0 }: { color: string; className?: string; delay?: number }) {
  const half = "M106 12 C 118 12, 124 3, 135 5 C 145 7, 144 19, 135 18 C 128 17, 129 10, 135 10.5 M141 12 C 158 12, 172 12, 196 12";
  const draw = {
    initial: { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, amount: 0.6 },
    transition: { duration: 1.6, delay, ease: "easeInOut" as const },
  };
  return (
    <svg viewBox="0 0 200 24" className={className} aria-hidden fill="none" stroke={color} strokeWidth="1" strokeLinecap="round">
      <motion.path d={half} {...draw} />
      <motion.path d={half} transform="translate(200 0) scale(-1 1)" {...draw} />
      <motion.path
        d="M100 6 L106 12 L100 18 L94 12 Z"
        fill={color}
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: delay + 0.9, duration: 0.5 }}
        style={{ transformOrigin: "50% 50%" }}
      />
    </svg>
  );
}

function Heart({ color, size }: { color: string; size: number }) {
  return (
    <svg viewBox="0 0 24 22" width={size} height={size} aria-hidden>
      <path d="M12 21 C 4 15, 0 10.5, 0 6.2 C 0 2.6, 2.7 0, 6 0 C 8.6 0, 10.6 1.5, 12 3.6 C 13.4 1.5, 15.4 0, 18 0 C 21.3 0, 24 2.6, 24 6.2 C 24 10.5, 20 15, 12 21 Z" fill={color} />
    </svg>
  );
}

/** Ambient drifting petals, hearts or pearls. Purely decorative. */
export function Drift({
  kind,
  colors,
  count = 16,
  rise = false,
  className = "",
}: {
  kind: "petal" | "heart" | "pearl";
  colors: string[];
  count?: number;
  rise?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {Array.from({ length: count }, (_, i) => {
        const left = pseudoRandom(i + 1) * 100;
        const size = 7 + pseudoRandom(i + 40) * 10;
        const duration = 9 + pseudoRandom(i + 80) * 9;
        const delay = -pseudoRandom(i + 120) * duration;
        const drift = (pseudoRandom(i + 160) - 0.5) * 80;
        const color = colors[i % colors.length];
        return (
          <motion.span
            key={i}
            className="absolute block"
            style={{ left: `${left}%`, top: rise ? "auto" : "-6%", bottom: rise ? "-6%" : "auto" }}
            animate={{
              y: rise ? ["0vh", "-110vh"] : ["0vh", "112vh"],
              x: [0, drift, drift * 0.3],
              rotate: kind === "petal" ? [0, 220, 400] : [0, 12, -8],
              opacity: [0, 0.9, 0.9, 0],
            }}
            transition={{ duration, delay, repeat: Infinity, ease: "linear" }}
          >
            {kind === "heart" ? (
              <Heart color={color} size={size} />
            ) : kind === "pearl" ? (
              <span
                className="block rounded-full"
                style={{ width: size * 0.7, height: size * 0.7, background: `radial-gradient(circle at 35% 30%, #FFFFFF, ${color} 70%)` }}
              />
            ) : (
              <span
                className="block"
                style={{
                  width: size,
                  height: size * 0.8,
                  background: `linear-gradient(135deg, ${shade(color, 0.35)}, ${color})`,
                  borderRadius: "80% 0 80% 0",
                }}
              />
            )}
          </motion.span>
        );
      })}
    </div>
  );
}

/** Concentric rings of petals that turn slowly in alternating directions. */
export function Mandala({
  color,
  accent,
  className = "",
  speed = 1,
}: {
  color: string;
  accent: string;
  className?: string;
  speed?: number;
}) {
  const reduced = useReducedMotion();
  const rings = [
    { r: 88, count: 32, rx: 3.2, ry: 9, fill: false },
    { r: 72, count: 20, rx: 6, ry: 12, fill: true },
    { r: 52, count: 16, rx: 4.5, ry: 10, fill: false },
    { r: 34, count: 10, rx: 6, ry: 11, fill: true },
  ];
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden fill="none">
      {rings.map((ring, i) => (
        <motion.g
          key={ring.r}
          animate={reduced ? undefined : { rotate: i % 2 ? -360 : 360 }}
          transition={{ duration: (70 + i * 25) / speed, repeat: Infinity, ease: "linear" }}
        >
          <circle cx="100" cy="100" r={ring.r + ring.ry + 3} stroke={color} strokeOpacity="0.55" strokeWidth="0.6" />
          {Array.from({ length: ring.count }, (_, j) => (
            <ellipse
              key={j}
              cx="100"
              cy={100 - ring.r}
              rx={ring.rx}
              ry={ring.ry}
              transform={`rotate(${(j * 360) / ring.count} 100 100)`}
              fill={ring.fill ? (j % 2 ? accent : color) : "none"}
              fillOpacity={ring.fill ? 0.85 : 1}
              stroke={color}
              strokeWidth="0.8"
            />
          ))}
          {Array.from({ length: ring.count }, (_, j) => (
            <circle
              key={`d${j}`}
              cx="100"
              cy={100 - ring.r - ring.ry - 3}
              r="1.3"
              fill={color}
              transform={`rotate(${((j + 0.5) * 360) / ring.count} 100 100)`}
            />
          ))}
        </motion.g>
      ))}
    </svg>
  );
}

/** A hanging strand of marigolds that sways from the top edge. */
export function Garland({
  flowers = 7,
  colors = ["#F4A836", "#E9782B"],
  className = "",
  style,
  delay = 0,
}: {
  flowers?: number;
  colors?: string[];
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const height = flowers * 20 + 18;
  return (
    <motion.svg
      viewBox={`0 0 24 ${height}`}
      className={className}
      style={{ transformOrigin: "50% 0%", ...style }}
      aria-hidden
      animate={reduced ? undefined : { rotate: [-2.2, 2.2, -2.2] }}
      transition={{ duration: 4.5, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <line x1="12" y1="0" x2="12" y2={height - 10} stroke="#6E5A2A" strokeWidth="0.8" />
      {Array.from({ length: flowers }, (_, i) => {
        const cy = 12 + i * 20;
        const color = colors[i % colors.length];
        return (
          <g key={i}>
            <circle cx="12" cy={cy} r="8.5" fill={color} />
            <circle cx="12" cy={cy} r="7.5" fill="none" stroke={shade(color, -0.18)} strokeWidth="3" strokeDasharray="1.6 1.4" />
            <circle cx="12" cy={cy} r="2.6" fill={shade(color, -0.35)} />
          </g>
        );
      })}
      <path d={`M12 ${height - 12} c -4 4, -4 8, 0 11 c 4 -3, 4 -7, 0 -11 Z`} fill="#4F7A3A" />
    </motion.svg>
  );
}

export { Heart };
