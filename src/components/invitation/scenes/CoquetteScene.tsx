"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Countdown } from "../Countdown";
import { EventList, VideoFrame } from "../EventsAndVideo";
import { RsvpForm } from "../RsvpForm";
import { SharePanel } from "../SharePanel";
import { calendarLink, dateParts, firstNames, formatTime, mapLinks, rsvpLine } from "../format";
import { AnimatedText } from "../motion/AnimatedText";
import { RevealTile, useRevealSet } from "../motion/RevealTile";
import { DateCard } from "../motion/DateCard";
import { Bow, Drift, Heart, gingham, shade } from "../motion/ornaments";
import { DemoActions, headline, type SceneProps } from "./shared";

function Card({
  pink,
  children,
  bow,
  tilt = 0,
  className = "",
}: {
  pink: string;
  children: React.ReactNode;
  bow?: "large" | "small";
  tilt?: number;
  className?: string;
}) {
  return (
    <motion.section
      className={`relative ${className}`}
      initial={{ opacity: 0, y: 40, rotate: tilt * 2 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: "spring", stiffness: 90, damping: 16 }}
    >
      <div className="rounded-[26px] p-[9px] shadow-[0_18px_40px_-18px_rgba(160,70,100,0.45)]" style={gingham(pink, 14)}>
        <div className={`relative rounded-[18px] bg-white px-6 text-center ${bow === "large" ? "pb-10 pt-24" : bow ? "pb-10 pt-14" : "py-10"}`}>
          {children}
        </div>
      </div>
      {bow && (
        <div className={`absolute left-1/2 -translate-x-1/2 ${bow === "large" ? "-top-14 w-48" : "-top-8 w-24"}`}>
          <Bow color={pink} className="h-auto w-full drop-shadow-[0_8px_10px_rgba(150,60,90,0.28)]" />
        </div>
      )}
    </motion.section>
  );
}

function Script({ children, color, nameClass }: { children: string; color: string; nameClass: string }) {
  return <AnimatedText as="h2" text={children} by="letter" effect="bounce" stagger={0.03} className={`${nameClass} text-4xl`} style={{ color }} />;
}

function Burst({ colors }: { colors: string[] }) {
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
      {Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        const distance = 110 + (i % 3) * 30;
        return (
          <motion.span
            key={i}
            className="absolute"
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{ x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, scale: 1, opacity: 0, rotate: i * 40 }}
            transition={{ duration: 1.3, ease: [0.2, 0.7, 0.3, 1] }}
          >
            <Heart color={colors[i % colors.length]} size={10 + (i % 3) * 4} />
          </motion.span>
        );
      })}
    </div>
  );
}

const pill = "inline-block rounded-full px-6 py-3 font-sans text-[10px] uppercase tracking-[0.24em]";

export function CoquetteScene({ template, content, theme, mode, slug, nameClass, closed }: SceneProps) {
  const pink = theme.line;
  const rose = theme.accent;
  const { features } = content;
  const links = mapLinks(content);
  const parts = dateParts(content.eventDate);
  const photos = content.photos.slice(0, 6);
  const flips = useRevealSet();
  const [dateShown, setDateShown] = useState(false);
  const shortAnnouncement = content.announcement.length <= 42;

  return (
    <div className="relative overflow-hidden pb-24" style={gingham(pink, 34)}>
      <div className="mx-auto max-w-[540px] space-y-16 px-4 pt-24">
        <Card pink={pink} bow="large">
          <Drift kind="heart" colors={[shade(pink, 0.3), pink]} count={8} rise className="rounded-[18px]" />
          <Drift kind="pearl" colors={["#F3E6EA", "#E9D3DA"]} count={6} className="rounded-[18px]" />
          <div className="relative">
            {content.greeting && (
              <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-[var(--muted)]">{content.greeting}</p>
            )}
            <div className="mx-auto mt-2 w-10">
              <Bow color={pink} sway={false} className="h-auto w-full" />
            </div>
            <AnimatedText
              as="h1"
              text={headline(content)}
              by="letter"
              effect="bounce"
              onView={false}
              delay={0.3}
              className={`${nameClass} mt-2 text-6xl leading-[1.1] sm:text-7xl`}
              style={{ color: rose }}
            />
            {content.announcement &&
              (shortAnnouncement ? (
                <AnimatedText
                  text={content.announcement}
                  onView={false}
                  delay={0.9}
                  className="mx-auto mt-3 max-w-xs font-display text-3xl uppercase leading-tight tracking-[0.06em] sm:text-4xl"
                />
              ) : (
                <AnimatedText text={content.announcement} onView={false} delay={0.9} className="mx-auto mt-4 max-w-sm font-serif text-xl leading-8 text-[var(--muted)]" />
              ))}
            {content.heroImage && (
              <motion.div
                className="mx-auto mt-7 aspect-[4/5] w-40 overflow-hidden rounded-[50%] border-[6px] shadow-[0_10px_24px_-10px_rgba(160,70,100,0.5)]"
                style={{ borderColor: shade(pink, 0.45) }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.3, type: "spring", stiffness: 140, damping: 14 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={content.heroImage} alt={`Photograph of ${firstNames(content)}`} className="h-full w-full object-cover" />
              </motion.div>
            )}
            <p className="mt-6 font-sans text-[11px] uppercase tracking-[0.28em]">{content.venue.name}</p>
            {content.venue.city && <p className="mt-1 font-serif text-lg text-[var(--muted)]">{content.venue.city}</p>}
            <motion.p
              className="mt-8 font-sans text-[9px] uppercase tracking-[0.3em]"
              style={{ color: rose }}
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            >
              Scroll for the sweet details ↓
            </motion.p>
          </div>
        </Card>

        <Card pink={pink} tilt={-1}>
          <Script color={rose} nameClass={nameClass}>The big day</Script>
          <div className="relative mt-6">
            <DateCard
              scratch={features.scratch}
              shape={content.scratchShape}
              foilColor={shade(pink, 0.1)}
              faceBackground={shade(pink, 0.8)}
              className="mx-auto w-64 sm:w-72"
              onReveal={() => setDateShown(true)}
            >
              <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-[var(--muted)]">{parts?.weekday}</p>
              <p className="font-display text-3xl uppercase leading-tight tracking-[0.04em]">{parts ? `${parts.month} ${parts.day}` : content.eventDate}</p>
              <p className="font-serif text-lg italic text-[var(--muted)]">
                {parts?.year} · {formatTime(content.eventTime)}
              </p>
            </DateCard>
            {dateShown && <Burst colors={[pink, rose, shade(pink, 0.4)]} />}
          </div>
          <AnimatePresence>
            {(dateShown || !features.scratch) && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.2 }}>
                {features.countdown && (
                  <div className="mt-6">
                    <Countdown eventDate={content.eventDate} eventTime={content.eventTime} />
                  </div>
                )}
                {features.calendar && (
                  <a href={calendarLink(content)} target="_blank" rel="noopener noreferrer" className={`${pill} mt-6`} style={{ background: rose, color: "#fff" }}>
                    Add to calendar
                  </a>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        {content.description && (
          <motion.section
            className="relative mx-2"
            initial={{ opacity: 0, rotate: 4, y: 30 }}
            whileInView={{ opacity: 1, rotate: 1.5, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ type: "spring", stiffness: 80, damping: 14 }}
          >
            <div
              className="rounded-sm px-7 pb-10 pt-12 text-left shadow-[0_18px_30px_-16px_rgba(120,60,80,0.4)]"
              style={{
                backgroundColor: "#FFFDFB",
                backgroundImage: `repeating-linear-gradient(180deg, transparent 0 31px, ${shade(pink, 0.55)} 31px 32px)`,
              }}
            >
              <Script color={rose} nameClass={nameClass}>A little note</Script>
              <AnimatedText text={content.description} stagger={0.02} className="mt-4 whitespace-pre-line font-serif text-xl leading-8" />
            </div>
            <span className="absolute -left-3 -top-3 h-7 w-24 -rotate-[24deg] opacity-90 shadow-sm" style={gingham(pink, 8)} />
            <span className="absolute -right-3 -top-2 h-7 w-24 rotate-[20deg] opacity-90 shadow-sm" style={gingham(pink, 8)} />
          </motion.section>
        )}

        {content.video && (
          <Card pink={pink} tilt={0.4}>
            <Script color={theme.accent} nameClass={nameClass}>A little message</Script>
            <div className="mt-5 overflow-hidden rounded-xl">
              <VideoFrame video={content.video} title={`A video from ${firstNames(content)}`} />
            </div>
          </Card>
        )}

        {content.events.length > 0 && (
          <Card pink={pink} tilt={-0.4}>
            <Script color={theme.accent} nameClass={nameClass}>{content.events.length > 1 ? "All the parties" : "The party"}</Script>
            <div className="mt-6 text-left">
              <EventList
                events={content.events}
                titleClass={`${nameClass} text-3xl`}
                rounded
                palette={[
                  { bg: shade(pink, 0.82), ink: theme.ink },
                  { bg: "#F3EFF7", ink: theme.ink },
                  { bg: "#FDF1E7", ink: theme.ink },
                ]}
              />
            </div>
          </Card>
        )}

        {features.schedule && content.schedule.length > 0 && (
          <Card pink={pink} bow="small" tilt={0.6}>
            <Script color={rose} nameClass={nameClass}>Party plans</Script>
            <ol className="mt-8 space-y-5">
              {content.schedule.map((item, i) => (
                <motion.li
                  key={`${item.time}-${i}`}
                  initial={{ opacity: 0, x: i % 2 ? 60 : -60 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ type: "spring", stiffness: 120, damping: 14 }}
                >
                  <div
                    className="flex items-center gap-3 px-8 py-3 text-left text-white"
                    style={{
                      background: `linear-gradient(180deg, ${shade(rose, 0.25)}, ${rose})`,
                      clipPath: "polygon(0 0, 100% 0, 95% 50%, 100% 100%, 0 100%, 5% 50%)",
                    }}
                  >
                    <span className="shrink-0 rounded-full bg-white/90 px-2.5 py-1 font-sans text-[10px] uppercase tracking-[0.14em]" style={{ color: rose }}>
                      {item.time}
                    </span>
                    <span className="font-display text-lg leading-tight">{item.title}</span>
                  </div>
                  {(item.location || item.detail) && (
                    <p className="mt-1.5 font-serif text-base italic text-[var(--muted)]">
                      {[item.location, item.detail].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </motion.li>
              ))}
            </ol>
          </Card>
        )}

        {features.gallery && photos.length > 0 && (
          <section className="text-center">
            <div className="inline-block rounded-full bg-white px-6 py-2 shadow-sm">
              <Script color={rose} nameClass={nameClass}>Sweet moments</Script>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8">
              {photos.map((photo, i) => (
                <motion.div
                  key={photo + i}
                  className="relative"
                  style={{ rotate: i % 2 ? 3 : -3 }}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ delay: (i % 2) * 0.12, type: "spring", stiffness: 110, damping: 14 }}
                >
                  <RevealTile
                    effect="flip"
                    revealed={flips.revealed.has(i)}
                    onToggle={() => flips.toggle(i)}
                    label={`photograph ${i + 1}`}
                    className="aspect-[4/5] w-full"
                    cover={
                      <span className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-md border-[6px] border-white shadow-md" style={gingham(pink, 16)}>
                        <span className="rounded-full bg-white px-3 py-1.5">
                          <Heart color={rose} size={18} />
                        </span>
                        <span className="rounded-full bg-white px-3 py-1 font-sans text-[9px] uppercase tracking-[0.22em]" style={{ color: rose }}>
                          Tap to peek
                        </span>
                      </span>
                    }
                  >
                    <span className="block h-full w-full rounded-md bg-white p-2 pb-7 shadow-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo} alt={`Photograph ${i + 1}`} className="h-full w-full object-cover" />
                    </span>
                  </RevealTile>
                  <div className="pointer-events-none absolute -top-5 left-1/2 w-14 -translate-x-1/2">
                    <Bow color={pink} sway={false} className="h-auto w-full" />
                  </div>
                </motion.div>
              ))}
            </div>
            {flips.revealed.size < photos.length && (
              <button type="button" onClick={() => flips.all(photos.length)} className={`${pill} mt-8 bg-white shadow-sm`} style={{ color: rose }}>
                Peek at all
              </button>
            )}
          </section>
        )}

        <Card pink={pink} tilt={-0.6}>
          <Script color={rose} nameClass={nameClass}>Where to find us</Script>
          <p className="mt-4 font-display text-2xl uppercase tracking-[0.05em]">{content.venue.name}</p>
          <p className="mt-2 font-serif text-lg text-[var(--muted)]">
            {content.venue.address}
            {content.venue.address && content.venue.city && <br />}
            {content.venue.city}
          </p>
          {features.map && (
            <div className="mt-6 overflow-hidden rounded-2xl border-4" style={{ borderColor: shade(pink, 0.5) }}>
              <iframe title={`Map of ${content.venue.name}`} src={links.embed} className="h-60 w-full" style={{ filter: "saturate(0.7) hue-rotate(-12deg)" }} loading="lazy" />
            </div>
          )}
          <a href={links.directions} target="_blank" rel="noopener noreferrer" className={`${pill} mt-6`} style={{ background: rose, color: "#fff" }}>
            Get directions
          </a>
        </Card>

        {content.rsvpEnabled && (
          <Card pink={pink} bow="small">
            <Script color={rose} nameClass={nameClass}>Will you come?</Script>
            <p className="mb-8 mt-3 font-serif text-lg italic text-[var(--muted)]">{rsvpLine(content, closed)}</p>
            <div className="text-left">{!closed && <RsvpForm mode={mode} slug={slug} settings={content.rsvp} />}</div>
          </Card>
        )}

        {mode === "live" && slug && (
          <section className="rounded-[22px] bg-white px-6 py-10">
            <SharePanel path={`/i/${slug}`} dark={theme.ink} />
          </section>
        )}

        <footer className="rounded-[22px] bg-white/90 px-6 py-10 text-center">
          <div className="mx-auto w-12">
            <Bow color={pink} sway={false} className="h-auto w-full" />
          </div>
          <p className={`${nameClass} mt-2 text-4xl`} style={{ color: rose }}>
            {firstNames(content)}
          </p>
          <p className="mt-3 font-sans text-[9px] uppercase tracking-[0.3em] text-[var(--muted)]">An invitation by Solène Digital Studio</p>
          {mode === "demo" && <DemoActions template={template} className="rounded-full" />}
        </footer>
      </div>
    </div>
  );
}
