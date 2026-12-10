"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { HolidayStyle } from "@/lib/types";
import { Countdown } from "../Countdown";
import { EventList, VideoFrame } from "../EventsAndVideo";
import { RsvpForm } from "../RsvpForm";
import { SharePanel } from "../SharePanel";
import { calendarLink, dateParts, firstNames, formatLongDate, formatTime, mapLinks, rsvpLine } from "../format";
import { Bauble, GiftBox, LightString, Pearls, RibbonDivider, Snowfall, Snowflake, tartan } from "../holiday/ornaments";
import { AnimatedText } from "../motion/AnimatedText";
import { DateCard } from "../motion/DateCard";
import { Parallax } from "../motion/Parallax";
import { useRevealSet, RevealTile } from "../motion/RevealTile";
import { shade } from "../motion/ornaments";
import { DemoActions, type SceneProps } from "./shared";

const LOOK: Record<
  HolidayStyle,
  {
    kicker: string;
    lights: string[];
    snow: string;
    glow: string;
    frame: "arch" | "pearl" | "tartan" | "frost" | "clock";
    gifts: { paper: string; ribbon: string }[];
    baubles: { color: string; accent: string }[];
  }
> = {
  noel: {
    kicker: "A Christmas invitation",
    lights: ["#FFE2A8", "#2F6B45", "#F7D27A", "#F2E7DC"],
    snow: "#FFFFFF",
    glow: "rgba(255,214,150,0.45)",
    frame: "arch",
    gifts: [
      { paper: "#6E1E2C", ribbon: "#E7C98A" },
      { paper: "#1E4632", ribbon: "#F4E4BC" },
      { paper: "#E7C98A", ribbon: "#6E1E2C" },
    ],
    baubles: [
      { color: "#7A2433", accent: "#E7C98A" },
      { color: "#1E4632", accent: "#F4E4BC" },
      { color: "#C6A15B", accent: "#6E1E2C" },
      { color: "#4A1820", accent: "#E7C98A" },
    ],
  },
  coquette: {
    kicker: "A coquette Christmas",
    lights: ["#FFE3EC", "#F6B5C8", "#FFFFFF", "#E7C2C8"],
    snow: "#FFFFFF",
    glow: "rgba(214,120,150,0.4)",
    frame: "pearl",
    gifts: [
      { paper: "#F6C9D4", ribbon: "#F7F1EE" },
      { paper: "#FFF6F8", ribbon: "#E7A8B8" },
      { paper: "#E7C2C8", ribbon: "#8C4A5C" },
    ],
    baubles: [
      { color: "#F4C3D0", accent: "#8C4A5C" },
      { color: "#F7F1EE", accent: "#C4897A" },
      { color: "#E7A8B8", accent: "#FFFFFF" },
      { color: "#C4897A", accent: "#FFF6F8" },
    ],
  },
  evergreen: {
    kicker: "Gather by the fire",
    lights: ["#F4E4BC", "#C6A15B", "#F7F3E8", "#E7C98A"],
    snow: "#FFFFFF",
    glow: "rgba(198,161,91,0.35)",
    frame: "tartan",
    gifts: [
      { paper: "#1E4632", ribbon: "#C6A15B" },
      { paper: "#6E1E2C", ribbon: "#1E4632" },
      { paper: "#C6A15B", ribbon: "#6E1E2C" },
    ],
    baubles: [
      { color: "#1E4632", accent: "#C6A15B" },
      { color: "#6E1E2C", accent: "#F4E4BC" },
      { color: "#C6A15B", accent: "#1E4632" },
      { color: "#0F2419", accent: "#E7C98A" },
    ],
  },
  winter: {
    kicker: "The winter edit",
    lights: ["#F4F7FB", "#A9C0D4", "#FFFFFF", "#D5E2EF"],
    snow: "#FFFFFF",
    glow: "rgba(120,160,200,0.55)",
    frame: "frost",
    gifts: [
      { paper: "#E7EEF5", ribbon: "#8AA0B4" },
      { paper: "#F7F9FC", ribbon: "#6E8498" },
      { paper: "#C5D4E2", ribbon: "#F7F9FC" },
    ],
    baubles: [
      { color: "#D5E4F0", accent: "#6E8498" },
      { color: "#F7F9FC", accent: "#8AA0B4" },
      { color: "#A9C0D4", accent: "#1E2A3A" },
      { color: "#8AA0B4", accent: "#F4F7FB" },
    ],
  },
  midnight: {
    kicker: "New Year’s Eve",
    lights: ["#E4C98A", "#F6EFE2", "#C6A15B", "#FFF6D8"],
    snow: "#F6EFE2",
    glow: "rgba(228,201,138,0.45)",
    frame: "clock",
    gifts: [
      { paper: "#1A1714", ribbon: "#E4C98A" },
      { paper: "#E4C98A", ribbon: "#1A1714" },
      { paper: "#2A241C", ribbon: "#F6EFE2" },
    ],
    baubles: [
      { color: "#E4C98A", accent: "#1A1714" },
      { color: "#2A241C", accent: "#E4C98A" },
      { color: "#F6EFE2", accent: "#C6A15B" },
      { color: "#8A7040", accent: "#F6EFE2" },
    ],
  },
};

function Portrait({ src, frame, gold, stage }: { src: string; frame: (typeof LOOK)["noel"]["frame"]; gold: string; stage: string }) {
  const image = (
    <Parallax speed={0.08} className="absolute inset-x-0 -inset-y-[8%]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="h-full w-full object-cover" />
    </Parallax>
  );

  if (frame === "pearl") {
    return (
      <div className="relative mx-auto w-[min(78%,340px)]">
        <Pearls className="mb-3" />
        <div className="overflow-hidden rounded-[999px] p-[6px]" style={{ background: `linear-gradient(160deg, #FFFFFF, ${gold})` }}>
          <div className="relative aspect-[3/4] overflow-hidden rounded-[999px]">{image}</div>
        </div>
        <Pearls className="mt-3" />
      </div>
    );
  }

  if (frame === "tartan") {
    return (
      <div className="relative mx-auto w-[min(86%,420px)] p-3 shadow-xl" style={tartan(stage, "#7A2433", gold)}>
        <div className="relative aspect-[4/5] overflow-hidden" style={{ boxShadow: `inset 0 0 0 1px ${gold}` }}>
          {image}
        </div>
      </div>
    );
  }

  if (frame === "frost") {
    return (
      <div className="relative mx-auto w-[min(84%,400px)]">
        <Snowflake color={gold} className="absolute -left-3 -top-3 z-10 h-8 w-8" />
        <Snowflake color={gold} className="absolute -bottom-3 -right-3 z-10 h-8 w-8" />
        <div className="relative aspect-[4/5] overflow-hidden border bg-white/40 p-2 backdrop-blur-sm" style={{ borderColor: gold, boxShadow: "0 20px 50px -24px rgba(40,70,110,0.55)" }}>
          <div className="relative h-full overflow-hidden">{image}</div>
        </div>
      </div>
    );
  }

  if (frame === "clock") {
    return (
      <div className="relative mx-auto w-[min(78%,340px)]">
        <svg viewBox="-50 -50 100 100" className="absolute -inset-[8%] h-[116%] w-[116%]" aria-hidden>
          <circle r="48" fill="none" stroke={gold} strokeWidth="0.6" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="0" y1="-46" x2="0" y2="-42" stroke={gold} strokeWidth="1.2" transform={`rotate(${i * 30})`} />
          ))}
        </svg>
        <div className="relative aspect-square overflow-hidden rounded-full p-[5px]" style={{ background: gold }}>
          <div className="relative h-full overflow-hidden rounded-full">{image}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-[min(82%,380px)]">
      <div className="overflow-hidden rounded-t-[999px] p-[5px]" style={{ background: `linear-gradient(180deg, ${gold}, ${shade(gold, -0.25)})` }}>
        <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px]">{image}</div>
      </div>
    </div>
  );
}

const pill = "inline-flex min-h-11 items-center justify-center px-6 font-sans text-[10px] uppercase tracking-[0.24em]";

export function HolidayScene({ template, content, theme, mode, slug, nameClass, closed }: SceneProps) {
  const style: HolidayStyle = template.holiday ?? "noel";
  const look = LOOK[style];
  const { features } = content;
  const parts = dateParts(content.eventDate);
  const links = mapLinks(content);
  const [dateShown, setDateShown] = useState(!features.scratch);
  const [openGifts, setOpenGifts] = useState<Set<number>>(() => new Set());
  const ornaments = useRevealSet();
  const portrait = template.artwork?.backdrop ?? (content.heroImage || template.cover);
  const story = content.heroImage || template.artwork?.story;

  const gifts = [
    { label: "When", title: formatLongDate(content.eventDate), detail: `at ${formatTime(content.eventTime)}` },
    { label: "Where", title: content.venue.name, detail: [content.venue.address, content.venue.city].filter(Boolean).join(", ") },
    {
      label: "The evening",
      title: content.schedule[0]?.title ?? "Celebrate with us",
      detail: content.schedule[0]?.detail || content.schedule[0]?.time || content.announcement || "",
    },
  ];

  const drops = [
    { label: "the date", line: parts?.weekday ?? "Save the date", emphasis: parts?.day ?? "", note: parts ? `${parts.month} ${parts.year}` : content.eventDate },
    { label: "the hour", line: "Begins", emphasis: formatTime(content.eventTime), note: parts?.weekday ?? "" },
    { label: "the place", line: content.venue.city || "The venue", emphasis: "", note: content.venue.name },
    { label: "your reply", line: closed ? "Replies" : "Kindly reply", emphasis: closed ? "closed" : "", note: content.rsvp.deadline ? formatLongDate(content.rsvp.deadline) : "at your earliest" },
  ];

  function unwrap(index: number) {
    setOpenGifts((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  return (
    <div className="@container relative overflow-x-clip pb-24" style={{ background: "var(--paper)" }}>
      <header className="relative overflow-hidden pb-16 text-center" style={{ background: `linear-gradient(180deg, ${theme.stage} 0%, ${shade(theme.stage, 0.16)} 72%, var(--paper) 100%)`, color: theme.stageInk }}>
        <LightString colors={look.lights} />
        <Snowfall count={28} color={look.snow} glow={look.glow} />
        <div className="relative px-5 pt-4">
          <Portrait src={portrait} frame={look.frame} gold={theme.line} stage={theme.stage} />
          <p className="mt-8 font-sans text-[10px] uppercase tracking-[0.42em]" style={{ color: theme.line }}>
            {look.kicker}
          </p>
          {content.greeting && (
            <AnimatedText text={content.greeting} onView={false} delay={0.15} className="mt-4 font-serif text-lg italic opacity-90" />
          )}
          <AnimatedText
            as="h1"
            text={content.couple.first}
            by="letter"
            effect="rise"
            onView={false}
            delay={0.35}
            className={`${nameClass} mx-auto mt-3 max-w-[18ch] break-words text-[clamp(2.6rem,12cqw,4.75rem)] leading-[1.02]`}
          />
          {content.couple.second && (
            <>
              <RibbonDivider color={theme.line} className="mx-auto my-3" />
              <AnimatedText
                as="h1"
                text={content.couple.second}
                by="letter"
                effect="rise"
                onView={false}
                delay={0.7}
                className={`${nameClass} mx-auto max-w-[18ch] break-words text-[clamp(2.6rem,12cqw,4.75rem)] leading-[1.02]`}
              />
            </>
          )}
          {content.announcement && (
            <p className="mx-auto mt-6 max-w-md font-serif text-lg leading-8 opacity-90 sm:text-xl">{content.announcement}</p>
          )}
        </div>
      </header>

      <section className="px-5 py-14 text-center sm:px-8">
        <p className="font-sans text-[10px] uppercase tracking-[0.36em]" style={{ color: theme.line }}>Save the date</p>
        <div className="mt-6">
          <DateCard
            scratch={features.scratch}
            shape={content.scratchShape}
            foilColor={theme.line}
            faceBackground={theme.panel}
            className="mx-auto w-64 sm:w-72"
            onReveal={() => setDateShown(true)}
          >
            <p className="font-sans text-[10px] uppercase tracking-[0.3em]" style={{ color: theme.accent }}>{parts?.weekday}</p>
            <p className="font-display text-5xl leading-none">{parts?.day ?? content.eventDate}</p>
            <p className="mt-1 font-serif text-lg text-[var(--muted)]">
              {parts ? `${parts.month} ${parts.year}` : ""} · {formatTime(content.eventTime)}
            </p>
          </DateCard>
        </div>
        <AnimatePresence>
          {dateShown && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              {features.countdown && (
                <div className="mx-auto mt-8 max-w-sm">
                  <Countdown eventDate={content.eventDate} eventTime={content.eventTime} />
                </div>
              )}
              {features.calendar && (
                <a href={calendarLink(content)} target="_blank" rel="noopener noreferrer" className={`${pill} mt-8 border`} style={{ borderColor: "var(--line)" }}>
                  Add to calendar
                </a>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className="px-4 pb-16 sm:px-8">
        <div className="mb-8 text-center">
          <LightString colors={look.lights} count={9} sag={16} />
          <h2 className="font-display text-3xl sm:text-4xl">Unwrap the details</h2>
        </div>
        <div className="mx-auto grid max-w-xl grid-cols-3 gap-2 sm:gap-5">
          {gifts.map((gift, index) => {
            const wrap = look.gifts[index % look.gifts.length];
            const open = openGifts.has(index);
            return (
              <button key={gift.label} type="button" onClick={() => unwrap(index)} aria-expanded={open} className="min-w-0 text-center">
                <span className="relative mx-auto block h-32 w-full max-w-[140px] sm:h-40">
                  <GiftBox paper={wrap.paper} ribbon={wrap.ribbon} open={open} className="h-full w-full" />
                </span>
                <span className="mt-2 block font-sans text-[9px] uppercase tracking-[0.18em] sm:text-[10px] sm:tracking-[0.28em]" style={{ color: theme.line }}>
                  {open ? gift.label : "Open"}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mx-auto mt-6 grid max-w-xl gap-3">
          {gifts.map((gift, index) =>
            openGifts.has(index) ? (
              <motion.div key={gift.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="px-4 py-4 text-center" style={{ background: "var(--panel)" }}>
                <p className="font-sans text-[10px] uppercase tracking-[0.28em]" style={{ color: theme.line }}>{gift.label}</p>
                <p className="mt-1 font-display text-2xl leading-tight">{gift.title}</p>
                {gift.detail && <p className="mt-1 font-serif text-base text-[var(--muted)]">{gift.detail}</p>}
              </motion.div>
            ) : null,
          )}
        </div>
      </section>

      {(content.description || story) && (
        <section className="mx-5 mb-16 px-5 py-12 text-center sm:mx-8" style={{ background: "var(--panel)" }}>
          <h2 className="font-display text-3xl">
            {content.eventType === "wedding" || content.eventType === "engagement" ? "Our story" : "The gathering"}
          </h2>
          {story && story !== portrait && (
            <div className="mx-auto mt-8 w-[min(70%,260px)] overflow-hidden" style={{ boxShadow: `0 0 0 1px ${theme.line}` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={story} alt="" className="aspect-[4/5] w-full object-cover" />
            </div>
          )}
          {content.description && (
            <p className="mx-auto mt-6 max-w-md whitespace-pre-line font-serif text-lg leading-8 text-[var(--muted)] sm:text-xl">{content.description}</p>
          )}
        </section>
      )}

      {content.events.length > 0 && (
        <section className="px-5 pb-16 sm:px-8">
          <h2 className="mb-8 text-center font-display text-3xl">{content.events.length > 1 ? "The festivities" : "The festivity"}</h2>
          <div className="mx-auto max-w-xl">
            <EventList events={content.events} titleClass={`${nameClass} text-3xl`} />
          </div>
        </section>
      )}

      {content.video && (
        <section className="px-5 pb-16 sm:px-8">
          <h2 className="mb-8 text-center font-display text-3xl">A message for you</h2>
          <VideoFrame video={content.video} title={`A video from ${firstNames(content)}`} />
        </section>
      )}

      {features.schedule && content.schedule.length > 0 && (
        <section className="px-5 pb-16 sm:px-8">
          <h2 className="mb-8 text-center font-display text-3xl">The evening</h2>
          <ol className="mx-auto max-w-md space-y-6 border-l pl-6" style={{ borderColor: "color-mix(in srgb, var(--line) 55%, transparent)" }}>
            {content.schedule.map((item, i) => (
              <li key={`${item.time}-${i}`} className="relative">
                <span className="absolute -left-[29px] top-2 h-2.5 w-2.5 rounded-full" style={{ background: theme.line }} />
                <p className="font-sans text-[11px] uppercase tracking-[0.2em]" style={{ color: theme.line }}>{item.time}</p>
                <p className="mt-1 font-display text-2xl">{item.title}</p>
                {item.detail && <p className="font-serif text-lg text-[var(--muted)]">{item.detail}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="px-5 pb-16 text-center sm:px-8">
        <h2 className="font-display text-3xl">The ornaments</h2>
        <p className="mx-auto mt-3 max-w-sm font-serif text-lg text-[var(--muted)]">Tap a bauble to reveal what it holds.</p>
        <div className="relative mx-auto mt-8 grid max-w-lg grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
          <span aria-hidden className="absolute inset-x-0 top-0 h-px" style={{ background: theme.line }} />
          {drops.map((drop, index) => {
            const glass = look.baubles[index % look.baubles.length];
            return (
              <div key={drop.label} className="min-w-0">
                <span aria-hidden className="mx-auto mb-1 block h-6 w-px" style={{ background: theme.line }} />
                <RevealTile
                  revealed={ornaments.revealed.has(index)}
                  onToggle={() => ornaments.toggle(index)}
                  effect="flip"
                  label={drop.label}
                  className="mx-auto aspect-[5/6] w-full max-w-[140px]"
                  cover={
                    <span className="flex h-full items-center justify-center">
                      <Bauble color={glass.color} accent={glass.accent} className="h-full w-full drop-shadow-md" />
                    </span>
                  }
                >
                  <span className="flex h-full flex-col items-center justify-center px-2 text-center" style={{ background: "var(--panel)", color: "var(--ink)" }}>
                    <span className="font-sans text-[9px] uppercase tracking-[0.2em]" style={{ color: theme.line }}>{drop.line}</span>
                    {drop.emphasis && <span className="font-display text-3xl leading-none">{drop.emphasis}</span>}
                    <span className="mt-1 font-serif text-sm leading-snug">{drop.note}</span>
                  </span>
                </RevealTile>
              </div>
            );
          })}
        </div>
        <button type="button" onClick={() => ornaments.all(drops.length)} className={`${pill} mt-8 border`} style={{ borderColor: "var(--line)" }}>
          Reveal all
        </button>
      </section>

      <section className="px-5 pb-16 text-center sm:px-8">
        <h2 className="font-display text-3xl">The venue</h2>
        <p className="mt-4 font-display text-3xl sm:text-4xl">{content.venue.name}</p>
        <p className="mt-2 font-serif text-lg text-[var(--muted)]">{[content.venue.address, content.venue.city].filter(Boolean).join(", ")}</p>
        {features.map && (
          <iframe title={`Map of ${content.venue.name}`} src={links.embed} className="mt-8 h-64 w-full sm:h-80" style={{ filter: "grayscale(0.35) sepia(0.12)" }} loading="lazy" />
        )}
        <a href={links.directions} target="_blank" rel="noopener noreferrer" className={`${pill} mt-6 border`} style={{ borderColor: "var(--line)" }}>
          Get directions
        </a>
      </section>

      {content.rsvpEnabled && (
        <section className="px-5 pb-16 sm:px-8">
          <h2 className="mb-3 text-center font-display text-3xl">Kindly reply</h2>
          <p className="mb-8 text-center font-serif text-lg text-[var(--muted)]">{rsvpLine(content, closed)}</p>
          {!closed && <RsvpForm mode={mode} slug={slug} settings={content.rsvp} />}
        </section>
      )}

      {mode === "live" && slug && (
        <section className="border-t px-5 py-12 sm:px-8" style={{ borderColor: "color-mix(in srgb, var(--line) 45%, transparent)" }}>
          <SharePanel path={`/i/${slug}`} dark={theme.ink} />
        </section>
      )}

      <footer className="relative overflow-hidden px-5 pb-8 pt-10 text-center">
        <Snowfall count={16} color={look.snow} glow={look.glow} />
        <div className="relative">
          <LightString colors={look.lights} count={9} />
          <p className={`${nameClass} text-4xl`} style={{ color: theme.line }}>{firstNames(content)}</p>
          <p className="mt-3 font-sans text-[9px] uppercase tracking-[0.3em] text-[var(--muted)]">An invitation by Solène Digital Studio</p>
          {mode === "demo" && <DemoActions template={template} />}
        </div>
      </footer>
    </div>
  );
}
