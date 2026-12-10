"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function PhotoGallery({ photos }: { photos: string[] }) {
  const [index, setIndex] = useState(0);
  const count = photos.length;

  useEffect(() => {
    if (count < 2) return;
    const id = window.setInterval(() => setIndex((value) => (value + 1) % count), 5000);
    return () => window.clearInterval(id);
  }, [count]);

  if (count === 0) return null;
  const safeIndex = index % count;

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[3/2]" style={{ background: "var(--panel)" }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img
            key={photos[safeIndex] + safeIndex}
            src={photos[safeIndex]}
            alt={`Photograph ${safeIndex + 1} of ${count}`}
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
          />
        </AnimatePresence>
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((safeIndex - 1 + count) % count)}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-lg text-white backdrop-blur"
              aria-label="Previous photograph"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => setIndex((safeIndex + 1) % count)}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-lg text-white backdrop-blur"
              aria-label="Next photograph"
            >
              ›
            </button>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          {photos.map((photo, i) => (
            <button
              key={photo + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photograph ${i + 1}`}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: i === safeIndex ? 28 : 10,
                background: i === safeIndex ? "var(--accent)" : "color-mix(in srgb, var(--line) 50%, transparent)",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
