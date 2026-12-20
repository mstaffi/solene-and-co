"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AmbientPlayer } from "@/lib/music";
import { rsvpClosed } from "@/lib/options";
import { musicFor } from "@/lib/templates";
import type { InvitationContent, NameFont, OpeningStyle, SceneStyle, TemplateConfig } from "@/lib/types";
import { Countdown } from "./Countdown";
import { EventList, VideoFrame } from "./EventsAndVideo";
import { calendarLink, formatLongDate, formatTime } from "./format";
import { DateCard } from "./motion/DateCard";
import { ScrollRootContext } from "./motion/Parallax";
import { OPENINGS } from "./openings";
import { PhotoGallery } from "./PhotoGallery";
import { RsvpForm } from "./RsvpForm";
import { ChateauScene } from "./scenes/ChateauScene";
import { CelebrationScene } from "./scenes/CelebrationScene";
import { CoquetteScene } from "./scenes/CoquetteScene";
import { EditorialScene } from "./scenes/EditorialScene";
import { HolidayScene } from "./scenes/HolidayScene";
import type { SceneProps } from "./scenes/shared";
import { SharePanel } from "./SharePanel";

export type ExperienceMode = "demo" | "preview" | "live";

const NAME_FONT: Record<NameFont, string> = {
  display: "font-display",
  italiana: "font-italiana",
  script: "font-script",
};

const REPLAYABLE: ReadonlySet<OpeningStyle> = new Set(["doors", "rose", "curtain", "bloom", "starlight", "clouds"]);

const SCENES: Record<SceneStyle, (props: SceneProps) => React.ReactNode> = {
  chateau: ChateauScene,
  coquette: CoquetteScene,
  editorial: EditorialScene,
  celebration: CelebrationScene,
  holiday: HolidayScene,
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-8 flex items-center justify-center gap-4">
      <span className="h-px w-10" style={{ background: "var(--line)" }} />
      <p className="font-sans text-[10px] uppercase tracking-[0.36em]" style={{ color: "var(--line)" }}>
        {children}
      </p>
      <span className="h-px w-10" style={{ background: "var(--line)" }} />
    </div>
  );
}

function Reveal({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <motion.section
      className={className}
      style={style}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: [0.2, 0.6, 0.2, 1] }}
    >
      {children}
    </motion.section>
  );
}

function DemoBar({ template }: { template: TemplateConfig }) {
  return (
    <div className="sticky top-0 z-50 flex h-12 items-center justify-between gap-2 border-b border-[#DCC9B8] bg-[#F2E7DC]/95 px-3 text-[#2B2628] backdrop-blur sm:px-5">
      <Link
        href="/templates"
        className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.18em]"
      >
        <span aria-hidden>←</span> <span className="hidden sm:inline">Back to</span> Templates
      </Link>
      <p className="truncate text-center font-sans text-[9px] uppercase tracking-[0.2em] text-[#75676A] sm:text-[10px]">
        <span className="mr-2 rounded-full bg-[#CDBFD8] px-2 py-0.5 text-[#2B2628]">Demo</span>
        <span className="hidden sm:inline">{template.name} · sample data</span>
      </p>
      <a
        href={`/use/${template.id}`}
        className="shrink-0 bg-[#2B2628] px-3 py-2 font-sans text-[9px] uppercase tracking-[0.18em] text-[#F2E7DC] sm:text-[10px]"
      >
        Use this design
      </a>
    </div>
  );
}

export function InvitationExperience({
  template,
  content,
  mode,
  slug,
  frame = "screen",
  topBar,
}: {
  template: TemplateConfig;
  content: InvitationContent;
  mode: ExperienceMode;
  slug?: string;
  frame?: "screen" | "contained";
  topBar?: React.ReactNode;
}) {
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const playerRef = useRef<AmbientPlayer | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const Scene = template.scene ? SCENES[template.scene] : null;
  const [dateShown, setDateShown] = useState(false);
  const theme = {
    ...template.theme,
    ...(content.accent ? { line: content.accent } : {}),
    ...(template.customBackground && content.background ? { paper: content.background } : {}),
  };
  const nameClass = NAME_FONT[content.nameFont ?? template.nameFont];
  const Opening = OPENINGS[template.opening];
  const music = musicFor(template, content);
  const { features } = content;
  const closed = rsvpClosed(content.rsvp);

  useEffect(() => {
    return () => playerRef.current?.dispose();
  }, []);

  function startMusic() {
    if (!content.musicEnabled || playing) return;
    try {
      playerRef.current ??= new AmbientPlayer();
      playerRef.current.start(music);
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }

  function toggleMusic() {
    if (playing) {
      playerRef.current?.stop();
      setPlaying(false);
    } else {
      playerRef.current ??= new AmbientPlayer();
      playerRef.current.start(music);
      setPlaying(true);
    }
  }

  const style = {
    "--paper": theme.paper,
    "--ink": theme.ink,
    "--muted": theme.muted,
    "--line": theme.line,
    "--accent": theme.accent,
    "--panel": theme.panel,
  } as React.CSSProperties;

  const openingHeight =
    frame === "contained" ? "h-full min-h-[560px]" : mode === "demo" || topBar ? "h-[calc(100dvh-3rem)]" : "h-dvh";

  const mapQuery = encodeURIComponent(
    content.venue.mapQuery || [content.venue.name, content.venue.city].filter(Boolean).join(", "),
  );
  const heroImage = content.heroImage || content.photos[0] || template.cover;

  return (
    <ScrollRootContext.Provider value={frame === "contained" ? rootRef : null}>
    <div
      ref={rootRef}
      style={style}
      data-template={template.id}
      data-mode={mode}
      className={`relative bg-[var(--paper)] text-[var(--ink)] ${frame === "contained" ? "h-full overflow-y-auto" : "min-h-dvh"}`}
    >
      {mode === "demo" && <DemoBar template={template} />}
      {topBar}

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div key="opening" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <Opening
              theme={theme}
              artwork={template.artwork}
              first={content.couple.first}
              second={content.couple.second}
              nameClass={nameClass}
              className={openingHeight}
              onTap={startMusic}
              onDone={() => setOpened(true)}
              variant={template.holiday}
            />
          </motion.div>
        ) : Scene ? (
          <motion.article
            key="scene"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: template.id === "royal-chateau" ? 1.15 : 0.9, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <Scene
              template={template}
              content={content}
              theme={theme}
              mode={mode}
              slug={slug}
              nameClass={nameClass}
              closed={closed}
            />
          </motion.article>
        ) : (
          <motion.article
            key="invitation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9 }}
            className="pb-20"
          >
            <header className="relative">
              <motion.div
                className="relative mx-auto aspect-[4/5] max-h-[78vh] w-full max-w-3xl overflow-hidden sm:aspect-[16/11]"
                initial={{ scale: 1.06 }}
                animate={{ scale: 1 }}
                transition={{ duration: 2.2, ease: [0.2, 0.6, 0.2, 1] }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={heroImage} alt="" className="h-full w-full object-cover" />
                <div
                  className="absolute inset-0"
                  style={{ background: `linear-gradient(180deg, transparent 45%, ${theme.paper} 100%)` }}
                />
              </motion.div>
            </header>

            <div className="mx-auto max-w-2xl px-5 sm:px-8">
              <motion.section
                className="-mt-10 text-center sm:-mt-20"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 1 }}
              >
                {content.greeting && (
                  <p className="font-sans text-[10px] uppercase tracking-[0.38em] text-[var(--muted)]">
                    {content.greeting}
                  </p>
                )}
                <h1 className={`${nameClass} mt-6 text-5xl leading-[1.05] sm:text-7xl`}>
                  {content.couple.first}
                </h1>
                {content.couple.second && (
                  <>
                    <p className="my-3 font-serif text-3xl italic" style={{ color: "var(--line)" }}>
                      &amp;
                    </p>
                    <h2 className={`${nameClass} text-5xl leading-[1.05] sm:text-7xl`}>
                      {content.couple.second}
                    </h2>
                  </>
                )}
                {content.announcement && (
                  <p className="mx-auto mt-8 max-w-md font-serif text-xl leading-8 text-[var(--muted)]">
                    {content.announcement}
                  </p>
                )}
              </motion.section>

              <Reveal
                className="mt-16 border-y py-12 text-center"
                style={{ borderColor: "color-mix(in srgb, var(--line) 45%, transparent)" }}
              >
                <SectionLabel>Save the date</SectionLabel>
                {features.scratch ? (
                  <DateCard
                    scratch
                    shape={content.scratchShape}
                    foilColor={theme.line}
                    faceBackground={theme.panel}
                    className="mx-auto w-64 sm:w-72"
                    onReveal={() => setDateShown(true)}
                  >
                    <p className="font-display text-2xl leading-tight">{formatLongDate(content.eventDate)}</p>
                    <p className="mt-1 font-serif text-lg text-[var(--muted)]">at {formatTime(content.eventTime)}</p>
                  </DateCard>
                ) : (
                  <>
                    <p className="font-display text-3xl sm:text-4xl">{formatLongDate(content.eventDate)}</p>
                    <p className="mt-2 font-serif text-xl text-[var(--muted)]">at {formatTime(content.eventTime)}</p>
                  </>
                )}
                {features.countdown && (!features.scratch || dateShown) && (
                  <div className="mt-10">
                    <Countdown eventDate={content.eventDate} eventTime={content.eventTime} />
                  </div>
                )}
                {features.calendar && (
                  <a
                    href={calendarLink(content)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 inline-block border px-5 py-3 font-sans text-[10px] uppercase tracking-[0.24em]"
                    style={{ borderColor: "var(--line)" }}
                  >
                    Add to calendar
                  </a>
                )}
              </Reveal>

              {content.description && (
                <Reveal className="mt-16 text-center">
                  <SectionLabel>{content.eventType === "wedding" || content.eventType === "engagement" ? "Our story" : "The celebration"}</SectionLabel>
                  <p className="mx-auto max-w-lg whitespace-pre-line font-serif text-xl leading-8 text-[var(--muted)]">
                    {content.description}
                  </p>
                </Reveal>
              )}

              {content.video && (
                <Reveal className="mt-16 text-center">
                  <SectionLabel>A message for you</SectionLabel>
                  <VideoFrame video={content.video} title={`A video from ${content.couple.first}`} />
                </Reveal>
              )}

              {content.events.length > 0 && (
                <Reveal className="mt-16">
                  <SectionLabel>{content.events.length > 1 ? "The celebrations" : "The celebration"}</SectionLabel>
                  <div className="sm:mx-auto sm:max-w-md">
                    <EventList events={content.events} />
                  </div>
                </Reveal>
              )}

              {features.schedule && content.schedule.length > 0 && (
                <Reveal className="mt-16">
                  <SectionLabel>The day</SectionLabel>
                  <ol className="relative space-y-8 border-l pl-6 sm:mx-auto sm:max-w-md" style={{ borderColor: "color-mix(in srgb, var(--line) 50%, transparent)" }}>
                    {content.schedule.map((item, i) => (
                      <li key={`${item.time}-${i}`} className="relative">
                        <span
                          className="absolute -left-[29px] top-2 h-2.5 w-2.5 rotate-45"
                          style={{ background: "var(--line)" }}
                        />
                        <p className="font-sans text-[11px] uppercase tracking-[0.2em]" style={{ color: "var(--line)" }}>
                          {item.time}
                        </p>
                        <p className="mt-1 font-display text-2xl">{item.title}</p>
                        {item.location && (
                          <p className="font-sans text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{item.location}</p>
                        )}
                        {item.detail && <p className="font-serif text-lg text-[var(--muted)]">{item.detail}</p>}
                      </li>
                    ))}
                  </ol>
                </Reveal>
              )}

              <Reveal className="mt-16 text-center">
                <SectionLabel>The venue</SectionLabel>
                <h3 className="font-display text-4xl">{content.venue.name}</h3>
                <p className="mt-3 font-serif text-lg text-[var(--muted)]">
                  {content.venue.address}
                  {content.venue.address && content.venue.city && <br />}
                  {content.venue.city}
                </p>
                {features.map && (
                  <div className="mt-8 overflow-hidden border" style={{ borderColor: "color-mix(in srgb, var(--line) 50%, transparent)" }}>
                    <iframe
                      title={`Map of ${content.venue.name}`}
                      src={`https://maps.google.com/maps?q=${mapQuery}&z=13&output=embed`}
                      className="h-64 w-full sm:h-80"
                      style={{ filter: "grayscale(0.6) sepia(0.15)" }}
                      loading="lazy"
                    />
                  </div>
                )}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-block border px-5 py-3 font-sans text-[10px] uppercase tracking-[0.24em]"
                  style={{ borderColor: "var(--line)" }}
                >
                  Get directions
                </a>
              </Reveal>

              {features.gallery && content.photos.length > 0 && (
                <Reveal className="mt-16">
                  <SectionLabel>Moments</SectionLabel>
                  <PhotoGallery photos={content.photos} />
                </Reveal>
              )}

              {content.rsvpEnabled && (
                <Reveal className="mt-16">
                  <SectionLabel>Kindly reply</SectionLabel>
                  <p className="-mt-4 mb-8 text-center font-serif text-lg text-[var(--muted)]">
                    {closed
                      ? "Replies for this invitation have closed."
                      : content.rsvp.deadline
                        ? `Kindly reply by ${formatLongDate(content.rsvp.deadline)}.`
                        : "We would be honoured to save you a seat."}
                  </p>
                  {!closed && <RsvpForm mode={mode} slug={slug} settings={content.rsvp} />}
                </Reveal>
              )}

              {mode === "live" && slug && (
                <Reveal
                  className="mt-20 border-t pt-12"
                  style={{ borderColor: "color-mix(in srgb, var(--line) 45%, transparent)" }}
                >
                  <SectionLabel>Share</SectionLabel>
                  <SharePanel path={`/i/${slug}`} dark={theme.ink} />
                </Reveal>
              )}

              <footer className="mt-20 text-center">
                <p className="font-display text-xl" style={{ color: "var(--line)" }}>
                  {[content.couple.first, content.couple.second].filter(Boolean).map((name) => name.split(" ")[0]).join(" & ")}
                </p>
                <p className="mt-3 font-sans text-[9px] uppercase tracking-[0.3em] text-[var(--muted)]">
                  An invitation by Solène Digital Studio
                </p>
                {mode === "demo" && (
                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link href="/templates" className="border px-5 py-3 font-sans text-[10px] uppercase tracking-[0.22em]" style={{ borderColor: "var(--line)" }}>
                      Back to templates
                    </Link>
                    <a href={`/use/${template.id}`} className="px-5 py-3 font-sans text-[10px] uppercase tracking-[0.22em]" style={{ background: "var(--ink)", color: "var(--paper)" }}>
                      Use this design
                    </a>
                  </div>
                )}
              </footer>
            </div>
          </motion.article>
        )}
      </AnimatePresence>

      {opened && REPLAYABLE.has(template.opening) && (
        <button
          type="button"
          onClick={() => setOpened(false)}
          className={`${frame === "contained" ? "absolute" : "fixed"} bottom-[max(4.5rem,env(safe-area-inset-bottom))] left-4 z-50 h-11 rounded-full border px-4 font-sans text-[10px] uppercase tracking-[0.2em] shadow-lg backdrop-blur`}
          style={{
            background: "color-mix(in srgb, var(--paper) 85%, transparent)",
            borderColor: "var(--line)",
            color: "var(--ink)",
          }}
        >
          Replay
        </button>
      )}

      {content.musicEnabled && opened && (
        <button
          type="button"
          onClick={toggleMusic}
          aria-pressed={playing}
          aria-label={playing ? "Pause background music" : "Play background music"}
          className={`${frame === "contained" ? "absolute" : "fixed"} bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-50 flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border px-3.5 font-sans text-[10px] uppercase tracking-[0.2em] shadow-lg backdrop-blur sm:px-4`}
          style={{
            background: "color-mix(in srgb, var(--paper) 85%, transparent)",
            borderColor: "var(--line)",
            color: "var(--ink)",
          }}
        >
          <span className="flex h-3 items-end gap-[2px]" aria-hidden>
            {[0, 1, 2].map((bar) => (
              <motion.span
                key={bar}
                className="w-[3px] rounded-sm"
                style={{ background: "var(--accent)" }}
                animate={playing ? { height: [4, 12, 6, 10, 4] } : { height: 4 }}
                transition={playing ? { duration: 1.1, repeat: Infinity, delay: bar * 0.18 } : { duration: 0.2 }}
              />
            ))}
          </span>
          <span className="hidden sm:inline">{playing ? "Music on" : "Music off"}</span>
        </button>
      )}
    </div>
    </ScrollRootContext.Provider>
  );
}
