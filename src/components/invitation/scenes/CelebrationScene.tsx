"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Countdown } from "../Countdown";
import { EventList, VideoFrame } from "../EventsAndVideo";
import { RsvpForm } from "../RsvpForm";
import { SharePanel } from "../SharePanel";
import { calendarLink, dateParts, firstNames, formatTime, mapLinks, rsvpLine } from "../format";
import { AnimatedText } from "../motion/AnimatedText";
import { DateCard } from "../motion/DateCard";
import { Parallax } from "../motion/Parallax";
import { Garland, Mandala, shade } from "../motion/ornaments";
import { DemoActions, type SceneProps } from "./shared";

const JEWELS = [
  { bg: "#B0233F", ink: "#FFF6E8" },
  { bg: "#1F5F5B", ink: "#FFF6E8" },
  { bg: "#E3A72F", ink: "#3B1A2A" },
  { bg: "#5B2A6E", ink: "#FFF6E8" },
];

function Bunting({ colors }: { colors: string[] }) {
  return (
    <svg viewBox="0 0 240 18" preserveAspectRatio="none" className="h-4 w-full" aria-hidden>
      <path d="M0 1 Q120 6 240 1" stroke="#8A6A2A" strokeWidth="0.6" fill="none" />
      {Array.from({ length: 16 }, (_, i) => {
        const x = i * 15;
        return <path key={i} d={`M${x + 1} ${2 + Math.sin((i / 15) * Math.PI) * 3} l13 0 l-6.5 ${11 + (i % 2) * 2} Z`} fill={colors[i % colors.length]} />;
      })}
    </svg>
  );
}

function Heading({ title, gold }: { title: string; gold: string }) {
  return (
    <div className="mb-10 text-center">
      <svg viewBox="0 0 120 14" className="mx-auto h-3.5 w-28" aria-hidden fill={gold}>
        <path d="M60 0 L66 7 L60 14 L54 7 Z" />
        <circle cx="44" cy="7" r="2" />
        <circle cx="76" cy="7" r="2" />
        <path d="M0 7 H38 M82 7 H120" stroke={gold} strokeWidth="1" />
      </svg>
      <AnimatedText as="h2" text={title} by="letter" effect="rise" stagger={0.025} className="mt-3 font-display text-3xl sm:text-4xl" />
    </div>
  );
}

function Shower({ id, colors }: { id: number; colors: string[] }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 46 }, (_, i) => {
        const left = (i * 37 + (id % 97)) % 100;
        const duration = 2.4 + ((i * 7) % 10) / 6;
        return (
          <motion.span
            key={`${id}-${i}`}
            className="absolute -top-6 block h-3.5 w-3"
            style={{ left: `${left}%`, background: colors[i % colors.length], borderRadius: "80% 0 80% 0" }}
            initial={{ y: 0, rotate: 0, opacity: 1 }}
            animate={{ y: 520, rotate: 540, x: (i % 2 ? 1 : -1) * (20 + (i % 5) * 12), opacity: [1, 1, 0] }}
            transition={{ duration, delay: (i % 12) * 0.06, ease: "easeIn" }}
          />
        );
      })}
    </div>
  );
}

const pill = "inline-block rounded-full px-6 py-3 font-sans text-[10px] uppercase tracking-[0.26em] transition";

export function CelebrationScene({ template, content, theme, mode, slug, nameClass, closed }: SceneProps) {
  const { features } = content;
  const gold = theme.line;
  const parts = dateParts(content.eventDate);
  const links = mapLinks(content);
  const reduced = useReducedMotion();
  const [dateShown, setDateShown] = useState(false);
  const [showers, setShowers] = useState<number[]>([]);
  const [blessings, setBlessings] = useState(0);
  const backdrop = template.artwork?.backdrop ?? template.cover;
  const story = content.heroImage || template.artwork?.story;
  const photos = content.photos.slice(0, 6);
  const petals = ["#F4A836", "#E9782B", theme.accent, "#F7D774", "#F2B8B5"];

  function bless() {
    setBlessings((count) => count + 1);
    if (reduced) return;
    const id = Date.now();
    setShowers((current) => [...current.slice(-2), id]);
    window.setTimeout(() => setShowers((current) => current.filter((item) => item !== id)), 4200);
  }

  const panel = "relative mx-5 rounded-[28px] px-6 py-14 sm:mx-8 sm:px-10";
  const panelStyle = { background: "var(--panel)", boxShadow: `inset 0 0 0 1px ${gold}66` };

  return (
    <div className="relative" style={{ background: theme.stage }}>
      <div
        className="mx-auto max-w-[680px] pb-4"
        style={{
          backgroundColor: "var(--paper)",
          backgroundImage: `radial-gradient(${gold}26 1.2px, transparent 1.3px)`,
          backgroundSize: "22px 22px",
        }}
      >
        <header className="relative overflow-hidden pb-14 text-center" style={{ background: `linear-gradient(180deg, ${theme.stage} 0%, ${shade(theme.stage, 0.12)} 100%)`, color: theme.stageInk }}>
          <div aria-hidden className="h-5" style={{ background: `repeating-linear-gradient(90deg, ${gold} 0 10px, ${shade(gold, -0.3)} 10px 12px)` }} />
          <Bunting colors={JEWELS.map((jewel) => jewel.bg)} />
          {[
            { left: "6%", flowers: 10, delay: 0 },
            { left: "94%", flowers: 10, delay: 0.6 },
          ].map((garland) => (
            <div key={garland.left} className="absolute top-8 w-[7%] max-w-[32px] -translate-x-1/2" style={{ left: garland.left }}>
              <Garland flowers={garland.flowers} delay={garland.delay} className="h-auto w-full" />
            </div>
          ))}
          <div className="relative mx-auto mt-10 w-[min(76%,420px)]">
            <Mandala color={gold} accent={theme.accent} className="absolute -inset-[18%] h-[136%] w-[136%] opacity-30" />
            <div className="relative overflow-hidden rounded-t-[999px] p-1.5" style={{ background: gold }}>
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px]">
                <Parallax speed={0.08} className="absolute inset-x-0 -inset-y-[8%]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={backdrop} alt="" className="h-full w-full object-cover" />
                </Parallax>
              </div>
            </div>
          </div>
          <div className="relative px-6 pt-10">
            {content.greeting && (
              <AnimatedText text={content.greeting} onView={false} delay={0.2} className="font-sans text-[10px] uppercase tracking-[0.36em]" style={{ color: gold }} />
            )}
            <AnimatedText as="h1" text={content.couple.first} by="letter" effect="bounce" onView={false} delay={0.4} className={`${nameClass} mt-3 text-5xl leading-tight sm:text-6xl`} />
            {content.couple.second && (
              <>
                <p className="font-serif text-2xl italic" style={{ color: gold }}>&amp;</p>
                <AnimatedText as="h1" text={content.couple.second} by="letter" effect="bounce" onView={false} delay={0.9} className={`${nameClass} text-5xl leading-tight sm:text-6xl`} />
              </>
            )}
            {content.announcement && (
              <AnimatedText text={content.announcement} stagger={0.03} className="mx-auto mt-6 max-w-md font-serif text-xl leading-8 opacity-90" />
            )}
          </div>
        </header>
        <div aria-hidden className="h-5" style={{ background: `repeating-linear-gradient(90deg, ${gold} 0 10px, ${shade(gold, -0.3)} 10px 12px)` }} />

        <section className="px-6 py-16 text-center">
          <Heading title="Save the date" gold={gold} />
          <DateCard
            scratch={features.scratch}
            shape={content.scratchShape}
            foilColor={gold}
            faceBackground={`radial-gradient(circle at 50% 42%, #FFFDF8 42%, ${shade(gold, 0.55)} 78%, ${shade(gold, 0.2)} 100%)`}
            className="mx-auto w-64 sm:w-72"
            onReveal={() => setDateShown(true)}
          >
            <p className="font-sans text-[10px] uppercase tracking-[0.3em]" style={{ color: theme.accent }}>{parts?.weekday}</p>
            <p className="font-display text-5xl leading-none">{parts?.day ?? content.eventDate}</p>
            <p className="font-serif text-lg italic text-[var(--muted)]">
              {parts ? `${parts.month} ${parts.year}` : ""} · {formatTime(content.eventTime)}
            </p>
          </DateCard>
          <AnimatePresence>
            {(dateShown || !features.scratch) && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
                {features.countdown && (
                  <div className="mx-auto mt-8 max-w-sm">
                    <Countdown eventDate={content.eventDate} eventTime={content.eventTime} />
                  </div>
                )}
                {features.calendar && (
                  <a href={calendarLink(content)} target="_blank" rel="noopener noreferrer" className={`${pill} mt-8 text-[var(--paper)]`} style={{ background: theme.accent }}>
                    Add to calendar
                  </a>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {content.events.length > 0 && (
          <section className="px-5 pb-16 sm:px-8">
            <Heading title={content.events.length > 1 ? "The festivities" : "The festivity"} gold={gold} />
            <EventList events={content.events} titleClass={`${nameClass} text-4xl`} palette={JEWELS} rounded />
          </section>
        )}

        {(content.description || story) && (
          <section className={panel} style={panelStyle}>
            <Heading title={content.eventType === "wedding" || content.eventType === "engagement" ? "Our story" : "The celebration"} gold={gold} />
            {story && (
              <div className="mx-auto mb-8 w-[min(70%,300px)] overflow-hidden rounded-full p-1" style={{ background: gold }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={story} alt={`${firstNames(content)}`} className="aspect-square w-full rounded-full object-cover" />
              </div>
            )}
            {content.description && (
              <AnimatedText text={content.description} stagger={0.016} className="mx-auto max-w-md whitespace-pre-line text-center font-serif text-xl leading-8 text-[var(--muted)]" />
            )}
          </section>
        )}

        <section className="relative overflow-hidden px-6 py-16 text-center">
          {showers.map((id) => (
            <Shower key={id} id={id} colors={petals} />
          ))}
          <Heading title="Send your blessings" gold={gold} />
          <p className="mx-auto max-w-sm font-serif text-lg text-[var(--muted)]">Shower {firstNames(content)} with marigold petals.</p>
          <motion.button
            type="button"
            onClick={bless}
            whileTap={{ scale: 0.94 }}
            className={`${pill} mt-6 text-[var(--paper)]`}
            style={{ background: theme.stage, boxShadow: `0 0 0 2px ${gold}` }}
          >
            Shower blessings
          </motion.button>
          <p className="mt-3 h-5 font-sans text-[10px] uppercase tracking-[0.24em]" aria-live="polite" style={{ color: gold }}>
            {blessings > 0 ? `${blessings} ${blessings === 1 ? "blessing" : "blessings"} sent with love` : ""}
          </p>
        </section>

        {content.video && (
          <section className="px-5 pb-16 sm:px-8">
            <Heading title="A message for you" gold={gold} />
            <div className="overflow-hidden rounded-2xl p-1" style={{ background: gold }}>
              <VideoFrame video={content.video} title={`A video from ${firstNames(content)}`} className="rounded-xl" />
            </div>
          </section>
        )}

        {features.schedule && content.schedule.length > 0 && (
          <section className="px-6 pb-16">
            <Heading title="The programme" gold={gold} />
            <ol className="mx-auto max-w-md space-y-3">
              {content.schedule.map((item, i) => (
                <motion.li
                  key={`${item.time}-${i}`}
                  className="flex items-center gap-4 rounded-2xl px-4 py-4"
                  style={{ background: "var(--panel)" }}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.7 }}
                  transition={{ duration: 0.5 }}
                >
                  <svg viewBox="0 0 24 24" className="h-8 w-8 shrink-0" aria-hidden>
                    <motion.path
                      d="M12 3 C 15 7, 15 10, 12 12 C 9 10, 9 7, 12 3 Z"
                      fill="#F4A836"
                      animate={reduced ? undefined : { scaleY: [1, 1.12, 0.95, 1] }}
                      style={{ originX: "12px", originY: "12px" }}
                      transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.2 }}
                    />
                    <path d="M3 14 H21 C 20 19, 16 21, 12 21 C 8 21, 4 19, 3 14 Z" fill={theme.accent} />
                  </svg>
                  <div className="text-left">
                    <p className="font-sans text-[10px] uppercase tracking-[0.22em]" style={{ color: theme.accent }}>{item.time}</p>
                    <p className="font-display text-xl leading-tight">{item.title}</p>
                    {item.location && <p className="font-serif text-base text-[var(--muted)]">{item.location}</p>}
                    {item.detail && <p className="font-serif text-base italic text-[var(--muted)]">{item.detail}</p>}
                  </div>
                </motion.li>
              ))}
            </ol>
          </section>
        )}

        {features.gallery && photos.length > 0 && (
          <section className="px-6 pb-16">
            <Heading title="Memories" gold={gold} />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos.map((photo, i) => (
                <motion.div
                  key={photo + i}
                  className="overflow-hidden rounded-t-[999px] p-1"
                  style={{ background: JEWELS[i % JEWELS.length].bg }}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.6, delay: (i % 3) * 0.1 }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo} alt={`Photograph ${i + 1}`} className="aspect-[3/4] w-full rounded-t-[999px] object-cover" loading="lazy" />
                </motion.div>
              ))}
            </div>
          </section>
        )}

        <section className={panel} style={panelStyle}>
          <Heading title="The venue" gold={gold} />
          <div className="text-center">
            <p className="font-display text-3xl">{content.venue.name}</p>
            <p className="mt-2 font-serif text-lg text-[var(--muted)]">{[content.venue.address, content.venue.city].filter(Boolean).join(", ")}</p>
            {features.map && (
              <iframe title={`Map of ${content.venue.name}`} src={links.embed} className="mt-8 h-64 w-full rounded-2xl" loading="lazy" />
            )}
            <a href={links.directions} target="_blank" rel="noopener noreferrer" className={`${pill} mt-6 border`} style={{ borderColor: gold }}>
              Get directions
            </a>
          </div>
        </section>

        {content.rsvpEnabled && (
          <section className="px-6 py-16">
            <Heading title="Kindly reply" gold={gold} />
            <p className="mb-8 text-center font-serif text-lg italic text-[var(--muted)]">{rsvpLine(content, closed)}</p>
            {!closed && <RsvpForm mode={mode} slug={slug} settings={content.rsvp} />}
          </section>
        )}

        {mode === "live" && slug && (
          <section className="border-t px-6 py-12" style={{ borderColor: `${gold}66` }}>
            <SharePanel path={`/i/${slug}`} dark={theme.ink} />
          </section>
        )}

        <footer className="px-6 pb-20 pt-6 text-center">
          <Bunting colors={JEWELS.map((jewel) => jewel.bg)} />
          <p className={`${nameClass} mt-6 text-4xl`} style={{ color: theme.accent }}>{firstNames(content)}</p>
          <p className="mt-3 font-sans text-[9px] uppercase tracking-[0.3em] text-[var(--muted)]">An invitation by Solène Digital Studio</p>
          {mode === "demo" && <DemoActions template={template} />}
        </footer>
      </div>
    </div>
  );
}
