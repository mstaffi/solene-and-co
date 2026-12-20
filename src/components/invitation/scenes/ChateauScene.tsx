"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Countdown } from "../Countdown";
import { EventList, VideoFrame } from "../EventsAndVideo";
import { RsvpForm } from "../RsvpForm";
import { SharePanel } from "../SharePanel";
import { calendarLink, dateParts, firstNames, formatTime, mapLinks, rsvpLine } from "../format";
import { AnimatedText } from "../motion/AnimatedText";
import { Parallax, ScrollLine, useSectionProgress } from "../motion/Parallax";
import { RevealTile, useRevealSet } from "../motion/RevealTile";
import { DateCard } from "../motion/DateCard";
import { GOLD } from "../motion/ScratchReveal";
import { Drift, Flourish, WaxSeal } from "../motion/ornaments";
import { DemoActions, initials, type SceneProps } from "./shared";

const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

function Corner({ color, className }: { color: string; className: string }) {
  return (
    <svg viewBox="0 0 40 40" className={`absolute h-9 w-9 ${className}`} aria-hidden fill="none" stroke={color} strokeWidth="1">
      <path d="M2 38 V10 C 2 5, 5 2, 10 2 H38" />
      <path d="M8 38 V16 C 8 11, 11 8, 16 8 H38" strokeOpacity="0.6" />
      <circle cx="10" cy="10" r="2.2" fill={color} />
    </svg>
  );
}

function Chapter({ numeral, title, gold, children }: { numeral: string; title: string; gold: string; children: React.ReactNode }) {
  return (
    <section className="scroll-mt-16 px-5 py-14 sm:px-10 sm:py-16">
      <div className="mb-9 text-center sm:mb-10">
        <motion.p
          className="font-italiana text-[1.65rem] tracking-[0.08em]"
          style={{ color: gold }}
          initial={{ opacity: 0, scale: 0.7 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          {numeral}
        </motion.p>
        <AnimatedText as="h2" text={title} by="letter" effect="ink" stagger={0.03} className="mt-2 font-display text-[1.85rem] leading-tight sm:text-4xl" />
        <Flourish color={gold} className="mx-auto mt-4 h-5 w-36" delay={0.3} />
      </div>
      {children}
    </section>
  );
}

const outline = "inline-flex min-h-11 items-center justify-center border px-6 py-3 font-sans text-[10px] uppercase tracking-[0.24em] transition hover:bg-[var(--panel)]";

export function ChateauScene({ template, content, theme, mode, slug, nameClass, closed }: SceneProps) {
  const gold = theme.line;
  const art = template.artwork;
  const { features } = content;
  const monogram = initials(content);
  const links = mapLinks(content);
  const parts = dateParts(content.eventDate);
  const photos = content.photos.slice(0, 6);
  const tiles = useRevealSet();
  const [dateShown, setDateShown] = useState(false);
  const [portraitShown, setPortraitShown] = useState(false);
  const [timelineRef, timelineProgress] = useSectionProgress(["start 0.85", "end 0.6"]);
  const longestName = Math.max(content.couple.first.length, content.couple.second.length);
  const heroNameSize = longestName > 18 ? "text-[2rem] sm:text-4xl" : longestName > 11 ? "text-[2.35rem] sm:text-5xl" : "text-5xl sm:text-6xl";

  const chapters: { title: string; body: React.ReactNode }[] = [];

  chapters.push({
    title: "Save the date",
    body: (
      <div className="text-center">
        <DateCard
          scratch={features.scratch}
          shape={content.scratchShape}
          foilColor={GOLD}
          foilHearts={false}
          faceBackground={`radial-gradient(circle, var(--panel) 62%, color-mix(in srgb, ${gold} 30%, var(--panel)) 100%)`}
          className="mx-auto w-64 sm:w-72"
          onReveal={() => setDateShown(true)}
        >
          <p className="font-serif text-sm uppercase tracking-[0.28em] text-[var(--muted)]">{parts?.weekday}</p>
          <p className="mt-1 font-display text-6xl leading-none">{parts?.day ?? content.eventDate}</p>
          <p className="mt-2 font-italiana text-xl tracking-[0.12em]" style={{ color: gold }}>
            {parts ? `${parts.month} ${parts.year}` : ""}
          </p>
          <p className="mt-1 font-serif text-lg italic text-[var(--muted)]">at {formatTime(content.eventTime)}</p>
        </DateCard>
        <AnimatePresence>
          {(dateShown || !features.scratch) && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}>
              {features.countdown && (
                <div className="mx-auto mt-8 max-w-sm">
                  <Countdown eventDate={content.eventDate} eventTime={content.eventTime} />
                </div>
              )}
              {features.calendar && (
                <a href={calendarLink(content)} target="_blank" rel="noopener noreferrer" className={`${outline} mt-8`} style={{ borderColor: gold }}>
                  Add to calendar
                </a>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    ),
  });

  if (content.description || content.heroImage) {
    chapters.push({
      title: content.eventType === "wedding" || content.eventType === "engagement" ? "Our story" : "The celebration",
      body: (
        <div>
          {art?.story && (
            <div className="relative -mx-5 h-64 overflow-hidden sm:-mx-10 sm:h-80">
              <Parallax speed={0.16} className="absolute inset-x-0 -inset-y-[14%]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={art.story} alt="" className="chateau-painting h-full w-full object-cover object-[50%_45%]" />
              </Parallax>
              <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, var(--paper) 0%, transparent 22%, transparent 78%, var(--paper) 100%)" }} />
            </div>
          )}
          {content.description && (
            <AnimatedText
              text={content.description}
              stagger={0.018}
              className="mx-auto mt-10 max-w-md whitespace-pre-line px-1 text-center font-serif text-[1.35rem] leading-8 text-[var(--muted)] sm:text-xl"
            />
          )}
          {content.heroImage && (
            <div className="mx-auto mt-12 w-[min(78%,340px)]">
              <div className="rounded-t-[999px] border p-2" style={{ borderColor: gold }}>
                <RevealTile
                  revealed={portraitShown}
                  onToggle={() => setPortraitShown((value) => !value)}
                  label="the portrait"
                  className="aspect-[3/4] w-full rounded-t-[999px]"
                  cover={
                    <span className="flex h-full w-full flex-col items-center justify-center gap-4" style={{ background: "linear-gradient(180deg, var(--panel), var(--paper))" }}>
                      <WaxSeal color={theme.accent} initials={monogram} className="h-20 w-20" />
                      <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-[var(--muted)]">Lift the veil</span>
                    </span>
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={content.heroImage} alt={`Portrait of ${firstNames(content)}`} className="h-full w-full object-cover" />
                </RevealTile>
              </div>
            </div>
          )}
        </div>
      ),
    });
  }

  if (content.video) {
    chapters.push({
      title: "A message for you",
      body: (
        <div className="border p-1.5" style={{ borderColor: gold }}>
          <VideoFrame video={content.video} title={`A video from ${firstNames(content)}`} />
        </div>
      ),
    });
  }

  if (content.events.length > 0) {
    chapters.push({
      title: content.events.length > 1 ? "The celebrations" : "The celebration",
      body: (
        <div className="mx-auto max-w-md">
          <EventList events={content.events} titleClass={`${nameClass} text-3xl`} />
        </div>
      ),
    });
  }

  if (features.schedule && content.schedule.length > 0) {
    chapters.push({
      title: "The order of the day",
      body: (
        <div ref={timelineRef} className="relative mx-auto max-w-sm pl-12">
          <span aria-hidden className="absolute bottom-2 left-[15px] top-2 w-px" style={{ background: `${gold}33` }} />
          <ScrollLine progress={timelineProgress} color={gold} className="bottom-2 left-[15px] top-2" />
          <ol className="space-y-10">
            {content.schedule.map((item, i) => (
              <motion.li
                key={`${item.time}-${i}`}
                className="relative"
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.7 }}
              >
                <span className="absolute -left-[41px] top-1 flex h-5 w-5 rotate-45 items-center justify-center border bg-[var(--paper)]" style={{ borderColor: gold }}>
                  <span className="h-1.5 w-1.5" style={{ background: gold }} />
                </span>
                <p className="font-serif text-sm uppercase tracking-[0.22em]" style={{ color: gold }}>
                  {item.time}
                </p>
                <p className="mt-1 font-display text-2xl leading-snug">{item.title}</p>
                {item.location && <p className="mt-1 font-serif text-base italic text-[var(--muted)]">{item.location}</p>}
                {item.detail && <p className="font-serif text-lg italic text-[var(--muted)]">{item.detail}</p>}
              </motion.li>
            ))}
          </ol>
        </div>
      ),
    });
  }

  if (features.gallery && photos.length > 0) {
    chapters.push({
      title: "Moments",
      body: (
        <div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {photos.map((photo, i) => {
              const wide = photos.length % 2 === 1 && i === photos.length - 1;
              return (
                <div key={photo + i} className={`rounded-t-[999px] border p-1.5 ${wide ? "col-span-2 mx-auto w-1/2" : ""}`} style={{ borderColor: gold }}>
                  <RevealTile
                    revealed={tiles.revealed.has(i)}
                    onToggle={() => tiles.toggle(i)}
                    label={`photograph ${i + 1}`}
                    className="aspect-[3/4] w-full rounded-t-[999px]"
                    cover={
                      <span className="flex h-full w-full flex-col items-center justify-center gap-2" style={{ background: "linear-gradient(180deg, var(--panel), var(--paper))" }}>
                        <span className="font-italiana text-3xl" style={{ color: gold }}>
                          {NUMERALS[i]}
                        </span>
                        <span className="font-sans text-[9px] uppercase tracking-[0.28em] text-[var(--muted)]">Tap to reveal</span>
                      </span>
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo} alt={`Photograph ${i + 1}`} className="h-full w-full object-cover" />
                  </RevealTile>
                </div>
              );
            })}
          </div>
          {tiles.revealed.size < photos.length && (
            <div className="mt-8 text-center">
              <button type="button" onClick={() => tiles.all(photos.length)} className={outline} style={{ borderColor: gold }}>
                Reveal every moment
              </button>
            </div>
          )}
        </div>
      ),
    });
  }

  chapters.push({
    title: "The venue",
    body: (
      <div className="text-center">
        <AnimatedText as="h3" text={content.venue.name} className="font-display text-4xl" />
        <p className="mx-auto mt-3 max-w-sm font-serif text-lg leading-7 text-[var(--muted)]">
          {content.venue.address}
          {content.venue.address && content.venue.city && <br />}
          {content.venue.city}
        </p>
        {features.map && (
          <div className="mt-8 border p-1.5" style={{ borderColor: gold }}>
            <iframe
              title={`Map of ${content.venue.name}`}
              src={links.embed}
              className="h-64 w-full sm:h-80"
              style={{ filter: "grayscale(0.5) sepia(0.25)" }}
              loading="lazy"
            />
          </div>
        )}
        <a href={links.directions} target="_blank" rel="noopener noreferrer" className={`${outline} mt-6`} style={{ borderColor: gold }}>
          Get directions
        </a>
      </div>
    ),
  });

  if (content.rsvpEnabled) {
    chapters.push({
      title: "Kindly reply",
      body: (
        <div className="relative border px-5 pb-8 pt-14 sm:px-8" style={{ borderColor: gold }}>
          <WaxSeal color={theme.accent} initials={monogram} className="absolute -top-9 left-1/2 h-[72px] w-[72px] -translate-x-1/2 drop-shadow-[0_6px_8px_rgba(60,20,20,0.3)]" />
          <p className="mb-8 text-center font-serif text-lg italic text-[var(--muted)]">{rsvpLine(content, closed)}</p>
          {!closed && <RsvpForm mode={mode} slug={slug} settings={content.rsvp} />}
        </div>
      ),
    });
  }

  return (
    <div className="relative" style={{ background: theme.stage }}>
      <div className="chateau-sheet mx-auto max-w-[640px] shadow-[0_0_90px_rgba(80,60,30,0.14)] sm:border sm:border-[color-mix(in_srgb,var(--line)_45%,transparent)]">
        <header className="relative overflow-hidden">
          <motion.div
            aria-hidden
            className="absolute inset-x-[4.5%] bottom-[2%] top-[1.5%] z-10 rounded-t-[999px] border sm:inset-x-[5%]"
            style={{ borderColor: gold }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.6, ease: [0.2, 0.6, 0.2, 1] }}
          >
            <span className="absolute inset-[6px] rounded-t-[999px] border" style={{ borderColor: `${gold}77` }} />
          </motion.div>
          <div className="relative z-10 px-8 pt-16 text-center sm:px-14 sm:pt-24">
            {content.greeting && (
              <AnimatedText text={content.greeting} onView={false} delay={0.2} className="font-serif text-[11px] uppercase tracking-[0.28em] text-[var(--muted)] sm:text-xs sm:tracking-[0.32em]" />
            )}
            <AnimatedText as="h1" text={content.couple.first} by="letter" effect="ink" onView={false} delay={0.5} className={`${nameClass} ${heroNameSize} mt-4 leading-[1.15]`} />
            {content.couple.second && (
              <>
                <motion.p className="my-1 font-serif text-2xl italic leading-none" style={{ color: gold }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
                  &amp;
                </motion.p>
                <AnimatedText as="h1" text={content.couple.second} by="letter" effect="ink" onView={false} delay={1.3} className={`${nameClass} ${heroNameSize} leading-[1.15]`} />
              </>
            )}
            <Flourish color={gold} className="mx-auto mt-4 h-5 w-36" delay={1.6} />
          </div>
          {art?.backdrop && (
            <div className="relative -mt-4 overflow-hidden">
              <Parallax speed={0.1} className="relative aspect-[3/4] w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={art.backdrop} alt="" className="chateau-painting h-full w-full scale-[1.08] object-cover object-[50%_42%]" />
              </Parallax>
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(180deg, var(--paper) 0%, transparent 18%, transparent 68%, var(--paper) 100%)" }}
              />
            </div>
          )}
          <Drift kind="petal" colors={["#F2B8B5", "#F6CDB8", "#EAA8B4", "#FBE3D6"]} count={16} />
        </header>

        <section className="px-4 pt-7 sm:px-10">
          <motion.div
            className="relative px-5 py-11 text-center sm:px-10 sm:py-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1 }}
          >
            <span aria-hidden className="absolute inset-0 border" style={{ borderColor: gold }} />
            <span aria-hidden className="absolute inset-[6px] border" style={{ borderColor: `${gold}66` }} />
            <Corner color={gold} className="left-2 top-2" />
            <Corner color={gold} className="right-2 top-2 rotate-90" />
            <Corner color={gold} className="bottom-2 right-2 rotate-180" />
            <Corner color={gold} className="bottom-2 left-2 -rotate-90" />
            {content.announcement && (
              <AnimatedText text={content.announcement} stagger={0.04} className="mx-auto max-w-sm font-serif text-[1.45rem] leading-8 sm:text-2xl sm:leading-9" />
            )}
            <p className="mt-6 font-serif text-[13px] uppercase tracking-[0.18em] sm:tracking-[0.22em]" style={{ color: gold }}>
              {content.venue.name}
            </p>
            {content.venue.city && (
              <p className="mt-1 font-serif text-[13px] uppercase tracking-[0.16em]" style={{ color: gold }}>
                {content.venue.city}
              </p>
            )}
          </motion.div>
        </section>

        {chapters.map((chapter, i) => (
          <Chapter key={chapter.title} numeral={NUMERALS[i]} title={chapter.title} gold={gold}>
            {chapter.body}
          </Chapter>
        ))}

        {mode === "live" && slug && (
          <section className="border-t px-6 py-12" style={{ borderColor: `${gold}55` }}>
            <SharePanel path={`/i/${slug}`} dark={theme.ink} />
          </section>
        )}

        <footer className="px-6 pb-28 pt-6 text-center">
          <Flourish color={gold} className="mx-auto h-5 w-40" />
          <p className={`${nameClass} mt-4 text-4xl`} style={{ color: theme.accent }}>
            {firstNames(content)}
          </p>
          <p className="mt-3 font-sans text-[9px] uppercase tracking-[0.3em] text-[var(--muted)]">An invitation by Solène Digital Studio</p>
          {mode === "demo" && <DemoActions template={template} />}
        </footer>
      </div>
    </div>
  );
}
