"use client";

import { useMemo } from "react";
import { SHAPE_RATIO, ScratchReveal, foil, shapeMask, type ScratchShape } from "./ScratchReveal";

/**
 * The save-the-date face in a heart or circle. With `scratch` on, guests rub a foil to reveal
 * it; otherwise the face is shown as is. `onReveal` fires once the date is visible.
 */
export function DateCard({
  scratch,
  shape,
  foilColor,
  foilHearts = shape === "heart",
  faceBackground,
  className,
  children,
  onReveal,
}: {
  scratch: boolean;
  shape: Exclude<ScratchShape, "rect">;
  foilColor: string;
  foilHearts?: boolean;
  faceBackground: string;
  className?: string;
  children: React.ReactNode;
  onReveal?: () => void;
}) {
  const paint = useMemo(
    () => foil(foilColor, shape === "heart" ? "Scratch the heart" : "Scratch to reveal", { hearts: foilHearts }),
    [foilColor, shape, foilHearts],
  );
  const face = (
    <div
      className={`flex h-full w-full flex-col items-center justify-center text-center ${shape === "heart" ? "px-[16%] pb-[16%]" : "px-[12%]"}`}
      style={{ background: faceBackground }}
    >
      {children}
    </div>
  );

  if (!scratch) {
    return (
      <div className={className}>
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: SHAPE_RATIO[shape], ...shapeMask(shape) }}>
          {face}
        </div>
      </div>
    );
  }

  return (
    <ScratchReveal
      paint={paint}
      shape={shape}
      coverColor={foilColor}
      label="Or tap here to reveal the date"
      revealLabel="Reveal the rest"
      className={className}
      onReveal={onReveal}
    >
      {face}
    </ScratchReveal>
  );
}
