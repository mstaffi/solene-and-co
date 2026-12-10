"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { shade } from "./ornaments";

export type CoverPainter = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
export type ScratchShape = "heart" | "circle" | "rect";

const HEART_PATH = "M12 21.5 C 4 15.5, 0 11, 0 6.4 C 0 2.7, 2.7 0, 6.1 0 C 8.7 0, 10.7 1.5, 12 3.7 C 13.3 1.5, 15.3 0, 17.9 0 C 21.3 0, 24 2.7, 24 6.4 C 24 11, 20 15.5, 12 21.5 Z";

const MASKS: Record<Exclude<ScratchShape, "rect">, string> = {
  heart: `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 22' preserveAspectRatio='none'><path d='${HEART_PATH}'/></svg>`)}")`,
  circle: "radial-gradient(circle closest-side, #000 99%, transparent 100%)",
};

export function shapeMask(shape: ScratchShape): React.CSSProperties | undefined {
  if (shape === "rect") return undefined;
  return {
    maskImage: MASKS[shape],
    WebkitMaskImage: MASKS[shape],
    maskSize: "100% 100%",
    WebkitMaskSize: "100% 100%",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };
}

/** Width / height of each shape, so the face underneath can match it. */
export const SHAPE_RATIO: Record<ScratchShape, string> = { heart: "24 / 22", circle: "1 / 1", rect: "4 / 3" };

function clipShape(ctx: CanvasRenderingContext2D, shape: ScratchShape, width: number, height: number) {
  if (shape === "rect") return;
  if (shape === "circle") {
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, Math.min(width, height) / 2, 0, Math.PI * 2);
    ctx.clip();
    return;
  }
  const path = new Path2D(HEART_PATH);
  ctx.scale(width / 24, height / 22);
  ctx.clip(path);
  ctx.scale(24 / width, 22 / height);
}

function opaqueCount(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const { data } = ctx.getImageData(0, 0, width, height);
  let count = 0;
  for (let i = 3; i < data.length; i += 4 * 16) if (data[i] > 40) count += 1;
  return count;
}

/**
 * A scratch card. Children sit under a foil painted by `paint`, clipped to `shape`. Rubbing
 * erases the foil; once `threshold` of the painted foil is gone the rest dissolves. Progress is
 * measured against the foil that was actually painted, so shaped cards behave like square ones.
 * A text button gives keyboard and screen-reader users the same reveal.
 */
export function ScratchReveal({
  children,
  paint,
  shape = "rect",
  coverColor,
  label,
  revealLabel = "Reveal",
  threshold = 0.5,
  brush = 24,
  className,
  onReveal,
}: {
  children: React.ReactNode;
  paint: CoverPainter;
  shape?: ScratchShape;
  /** Solid colour shown until the canvas has painted, so the secret never flashes. */
  coverColor: string;
  label: string;
  revealLabel?: string;
  threshold?: number;
  brush?: number;
  className?: string;
  onReveal?: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const strokes = useRef(0);
  const baseline = useRef(0);
  const done = useRef(false);
  const paintRef = useRef(paint);
  const [revealed, setRevealed] = useState(false);
  const [painted, setPainted] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    paintRef.current = paint;
  }, [paint]);

  const reveal = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setRevealed(true);
    onReveal?.();
  }, [onReveal]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || done.current) return;
    const draw = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = wrap.getBoundingClientRect();
      if (!width || !height) return;
      let previous: HTMLCanvasElement | null = null;
      if (strokes.current > 0 && canvas.width && canvas.height) {
        previous = document.createElement("canvas");
        previous.width = canvas.width;
        previous.height = canvas.height;
        previous.getContext("2d")?.drawImage(canvas, 0, 0);
      }
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.save();
      clipShape(ctx, shape, width, height);
      paintRef.current(ctx, width, height);
      ctx.restore();
      baseline.current = opaqueCount(ctx, canvas.width, canvas.height);
      if (previous) {
        ctx.globalCompositeOperation = "destination-in";
        ctx.drawImage(previous, 0, 0, width, height);
        ctx.globalCompositeOperation = "source-over";
      }
      setPainted(true);
    };
    draw();
    let lastWidth = wrap.getBoundingClientRect().width;
    const observer = new ResizeObserver(() => {
      const width = wrap.getBoundingClientRect().width;
      if (Math.abs(width - lastWidth) < 1 || done.current) return;
      lastWidth = width;
      draw();
    });
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [shape]);

  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function measure() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx || !baseline.current) return;
    const remaining = opaqueCount(ctx, canvas.width, canvas.height);
    if (1 - remaining / baseline.current >= threshold) reveal();
  }

  function scratch(to: { x: number; y: number }) {
    const ctx = canvasRef.current?.getContext("2d", { willReadFrequently: true });
    if (!ctx || done.current) return;
    const from = last.current ?? to;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = brush * 2;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x + 0.01, to.y);
    ctx.stroke();
    last.current = to;
    strokes.current += 1;
    if (strokes.current % 8 === 0) measure();
  }

  const mask = shapeMask(shape);

  return (
    <div className={className}>
      <div ref={wrapRef} className="relative w-full overflow-hidden" style={{ aspectRatio: SHAPE_RATIO[shape], ...mask }}>
        <div className="absolute inset-0">{children}</div>
        <AnimatePresence>
          {!revealed && (
            <motion.div key="cover" className="absolute inset-0" exit={{ opacity: 0, scale: 1.06, filter: "blur(6px)" }} transition={{ duration: 0.7 }}>
              {!painted && <div aria-hidden className="absolute inset-0" style={{ background: coverColor }} />}
              <canvas
                ref={canvasRef}
                aria-hidden
                data-scratch-card
                className="absolute inset-0 h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
                onPointerDown={(event) => {
                  event.preventDefault();
                  event.currentTarget.setPointerCapture(event.pointerId);
                  last.current = null;
                  setStarted(true);
                  scratch(point(event));
                }}
                onPointerMove={(event) => {
                  if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                  scratch(point(event));
                }}
                onPointerUp={() => {
                  last.current = null;
                  measure();
                }}
                onPointerCancel={() => {
                  last.current = null;
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-4 flex min-h-6 items-center justify-center">
        {!revealed && (
          <button
            type="button"
            onClick={() => reveal()}
            className="font-sans text-[10px] uppercase tracking-[0.24em] text-[var(--muted)] underline decoration-dotted underline-offset-4"
          >
            {started ? revealLabel : label}
          </button>
        )}
      </div>
    </div>
  );
}

function sparkle(ctx: CanvasRenderingContext2D, width: number, height: number, color: string, count: number) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i += 1) {
    const x = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const y = ((Math.sin(i * 78.233) * 12345.6789) % 1 + 1) % 1;
    ctx.globalAlpha = 0.3 + (i % 5) / 8;
    ctx.beginPath();
    ctx.arc(x * width, y * height, 0.6 + (i % 3) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function caption(ctx: CanvasRenderingContext2D, width: number, y: number, text: string, color: string) {
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `500 ${Math.max(10, Math.round(width / 24))}px "Avenir Next", system-ui, sans-serif`;
  const spaced = text.toUpperCase().split("").join(String.fromCharCode(8202));
  ctx.fillText(spaced, width / 2, y);
}

function hearts(ctx: CanvasRenderingContext2D, width: number, height: number, color: string) {
  ctx.fillStyle = color;
  const step = Math.max(22, width / 9);
  for (let y = step / 2; y < height; y += step) {
    for (let x = ((y / step) % 2) * (step / 2) + step / 4; x < width; x += step) {
      const s = step / 7;
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.9);
      ctx.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.3, x, y - s * 0.4);
      ctx.bezierCurveTo(x + s * 0.6, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
      ctx.fill();
    }
  }
}

function isDark(hex: string) {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 110;
}

/** A metallic foil in any colour, with a soft diagonal sheen and an engraved caption. */
export function foil(base: string, text: string, options: { hearts?: boolean; ink?: string } = {}): CoverPainter {
  return (ctx, width, height) => {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, shade(base, -0.18));
    gradient.addColorStop(0.3, shade(base, 0.45));
    gradient.addColorStop(0.52, base);
    gradient.addColorStop(0.74, shade(base, 0.5));
    gradient.addColorStop(1, shade(base, -0.22));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1;
    for (let x = -height; x < width; x += 7) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }
    if (options.hearts) hearts(ctx, width, height, "rgba(255,255,255,0.5)");
    sparkle(ctx, width, height, "#FFFFFF", 80);
    caption(ctx, width, height * 0.46, text, options.ink ?? (isDark(base) ? shade(base, 0.88) : shade(base, -0.6)));
  };
}

export const GOLD = "#C9A35C";
