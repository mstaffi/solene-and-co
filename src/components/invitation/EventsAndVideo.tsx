"use client";

import { motion } from "framer-motion";
import { videoEmbed } from "@/lib/content";
import type { CelebrationEvent } from "@/lib/types";
import { formatLongDate, formatTime } from "./format";

function directions(event: CelebrationEvent) {
  const query = encodeURIComponent([event.venue, event.address].filter(Boolean).join(", "));
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

/**
 * The gatherings of a multi-day celebration. Styling comes from the invitation's CSS variables,
 * and `palette` gives each card its own colour where a design wants that.
 */
export function EventList({
  events,
  titleClass = "font-display text-2xl",
  palette,
  rounded = false,
}: {
  events: CelebrationEvent[];
  titleClass?: string;
  palette?: { bg: string; ink: string }[];
  rounded?: boolean;
}) {
  return (
    <ol className="space-y-4">
      {events.map((event, i) => {
        const colours = palette?.[i % palette.length];
        return (
          <motion.li
            key={event.id}
            className={`relative overflow-hidden border px-5 py-6 text-center ${rounded ? "rounded-2xl" : ""}`}
            style={{
              borderColor: colours ? "transparent" : "color-mix(in srgb, var(--line) 50%, transparent)",
              background: colours?.bg ?? "var(--panel)",
              color: colours?.ink ?? "var(--ink)",
            }}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.7, delay: (i % 2) * 0.08 }}
          >
            <p className="font-sans text-[10px] uppercase tracking-[0.3em] opacity-75">
              {events.length > 1 ? `${i + 1} of ${events.length} · ` : ""}
              {formatLongDate(event.date)}
              {event.time && ` · ${formatTime(event.time)}`}
            </p>
            <h4 className={`mt-2 ${titleClass}`}>{event.title}</h4>
            {event.venue && <p className="mt-2 font-sans text-xs uppercase tracking-[0.18em] opacity-80">{event.venue}</p>}
            {event.address && <p className="font-serif text-base opacity-80">{event.address}</p>}
            {event.description && <p className="mx-auto mt-3 max-w-sm font-serif text-lg leading-7 opacity-90">{event.description}</p>}
            {(event.venue || event.address) && (
              <a
                href={directions(event)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block border-b font-sans text-[10px] uppercase tracking-[0.22em]"
                style={{ borderColor: "currentColor" }}
              >
                Directions
              </a>
            )}
          </motion.li>
        );
      })}
    </ol>
  );
}

export function VideoFrame({ video, title, className = "" }: { video: string; title: string; className?: string }) {
  const src = videoEmbed(video);
  if (!src) return null;
  return (
    <div className={`relative aspect-video w-full overflow-hidden bg-black ${className}`}>
      <iframe
        src={src}
        title={title}
        loading="lazy"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}
