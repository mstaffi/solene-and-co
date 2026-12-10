"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Countdown } from "../Countdown";
import { EventList, VideoFrame } from "../EventsAndVideo";
import { RsvpForm } from "../RsvpForm";
import { SharePanel } from "../SharePanel";
import { calendarLink, dateParts, firstNames, formatTime, mapLinks, rsvpLine } from "../format";
import { AnimatedText } from "../motion/AnimatedText";
import { DateCard } from "../motion/DateCard";
import { Parallax } from "../motion/Parallax";
import { DemoActions, type SceneProps } from "./shared";

const EASE = [0.65, 0, 0.25, 1] as const;

function Section({ index, title, children }: { index: number; title: string; children: React.ReactNode }) {
  return (
    <section className="px-6 py-14 sm:px-10">
      <div className="mb-10">
        <div className="flex items-baseline gap-4 font-sans text-[10px] uppercase tracking-[0.32em]">
          <span style={{ color: "var(--accent)" }}>{String(index).padStart(2, "0")}</span>
          <span>{title}</span>
        </div>
        <motion.span
          aria-hidden
          className="mt-3 block h-px origin-left"
          style={{ background: "var(--ink)" }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 1 }}
          transition={{ duration: 1.1, ease: EASE }}
        />
      </div>
      {children}
    </section>
  );
}

/**
 * Oversized names sized to their length so the longest one always fits the column.
 * Capital letters run about 0.74em wide; the second line also carries the ampersand.
 */
export function editorialNameSize(first: string, second: string) {
  const fits = [18, 115 / Math.max(first.length, 1)];
  if (second) fits.push(97 / second.length);
  return `min(8rem, ${Math.min(...fits).toFixed(2)}cqw)`;
}

const button =
  "inline-block border px-6 py-3 font-sans text-[10px] uppercase tracking-[0.26em] transition hover:bg-[var(--ink)] hover:text-[var(--paper)]";

export function EditorialScene({ template, content, theme, mode, slug, nameClass, closed }: SceneProps) {
  const { features } = content;
  const parts = dateParts(content.eventDate);
  const links = mapLinks(content);
  const [dateShown, setDateShown] = useState(false);
  const cover = content.heroImage || template.artwork?.backdrop || template.cover;
  const story = template.artwork?.story || content.photos[1];
  const photos = content.photos.slice(0, 8);
  const [year, month, day] = content.eventDate.split("-");
  const numeric = year && month && day ? `${day}.${month}.${year}` : content.eventDate;
  const firstWord = (value: string) => value.trim().split(/\s+/)[0] ?? "";
  const nameSize = editorialNameSize(firstWord(content.couple.first), firstWord(content.couple.second));

  const sections: { title: string; body: React.ReactNode }[] = [];

  sections.push({
    title: "The date",
    body: (
      <div className="grid items-center gap-10 sm:grid-cols-[auto_1fr]">
        <DateCard
          scratch={features.scratch}
          shape={content.scratchShape}
          foilColor={theme.ink}
          foilHearts={false}
          faceBackground="var(--panel)"
          className="mx-auto w-56 sm:w-60"
          onReveal={() => setDateShown(true)}
        >
          <p className="font-display text-6xl leading-none" style={{ color: "var(--accent)" }}>
            {parts?.day ?? ""}
          </p>
          <p className="mt-2 font-sans text-[10px] uppercase tracking-[0.3em]">{parts ? `${parts.month} ${parts.year}` : content.eventDate}</p>
        </DateCard>
        <AnimatePresence>
          {(dateShown || !features.scratch) && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <p className="font-display text-5xl leading-none sm:text-6xl">{parts?.weekday}</p>
              <p className="mt-3 font-serif text-2xl italic text-[var(--muted)]">
                {parts ? `${parts.month} ${parts.day}, ${parts.year}` : content.eventDate} · {formatTime(content.eventTime)}
              </p>
              {features.countdown && (
                <div className="mt-8 max-w-sm">
                  <Countdown eventDate={content.eventDate} eventTime={content.eventTime} />
                </div>
              )}
              {features.calendar && (
                <a href={calendarLink(content)} target="_blank" rel="noopener noreferrer" className={`${button} mt-8`} style={{ borderColor: "var(--ink)" }}>
                  Add to calendar
                </a>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    ),
  });

  if (content.description) {
    sections.push({
      title: content.eventType === "wedding" || content.eventType === "engagement" ? "The story" : "The occasion",
      body: (
        <div className="grid gap-10 sm:grid-cols-2">
          <AnimatedText
            text={content.description}
            stagger={0.014}
            className="whitespace-pre-line font-serif text-xl leading-8 first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-6xl first-letter:leading-[0.85]"
          />
          {story && (
            <div className="relative aspect-[4/5] overflow-hidden">
              <Parallax speed={0.12} className="absolute inset-x-0 -inset-y-[12%]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={story} alt="" className="h-full w-full object-cover grayscale" />
              </Parallax>
            </div>
          )}
        </div>
      ),
    });
  }

  if (content.video) {
    sections.push({ title: "The film", body: <VideoFrame video={content.video} title={`A film from ${firstNames(content)}`} /> });
  }

  if (content.events.length > 0) {
    sections.push({
      title: content.events.length > 1 ? "The celebrations" : "The celebration",
      body: <EventList events={content.events} titleClass="font-display text-3xl" />,
    });
  }

  if (features.schedule && content.schedule.length > 0) {
    sections.push({
      title: "The programme",
      body: (
        <ol>
          {content.schedule.map((item, i) => (
            <motion.li
              key={`${item.time}-${i}`}
              className="grid grid-cols-[6.5rem_1fr] gap-4 border-b py-5 sm:grid-cols-[9rem_1fr]"
              style={{ borderColor: "color-mix(in srgb, var(--ink) 18%, transparent)" }}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <span className="pt-1 font-sans text-[11px] uppercase tracking-[0.22em]" style={{ color: "var(--accent)" }}>
                {item.time}
              </span>
              <span>
                <span className="block font-display text-2xl leading-tight">{item.title}</span>
                {item.location && <span className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">{item.location}</span>}
                {item.detail && <span className="block font-serif text-lg italic text-[var(--muted)]">{item.detail}</span>}
              </span>
            </motion.li>
          ))}
        </ol>
      ),
    });
  }

  if (features.gallery && photos.length > 0) {
    sections.push({
      title: "The portfolio",
      body: (
        <div>
          <div className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 sm:-mx-10 sm:px-10" tabIndex={0} aria-label="Photographs, scroll sideways">
            {photos.map((photo, i) => (
              <motion.figure
                key={photo + i}
                className="w-[72%] shrink-0 snap-center sm:w-[46%]"
                initial={{ filter: "grayscale(1)" }}
                whileInView={{ filter: "grayscale(0)" }}
                viewport={{ amount: 0.9 }}
                transition={{ duration: 0.9 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo} alt={`Photograph ${i + 1}`} className="aspect-[3/4] w-full object-cover" loading="lazy" />
                <figcaption className="mt-2 font-sans text-[10px] uppercase tracking-[0.24em] text-[var(--muted)]">
                  Plate {String(i + 1).padStart(2, "0")}
                </figcaption>
              </motion.figure>
            ))}
          </div>
          <p className="mt-2 font-sans text-[10px] uppercase tracking-[0.24em] text-[var(--muted)]">Scroll sideways →</p>
        </div>
      ),
    });
  }

  sections.push({
    title: "The venue",
    body: (
      <div>
        <AnimatedText as="h3" text={content.venue.name} className="font-display text-4xl leading-tight sm:text-5xl" />
        <p className="mt-3 font-serif text-xl text-[var(--muted)]">
          {[content.venue.address, content.venue.city].filter(Boolean).join(", ")}
        </p>
        {features.map && (
          <iframe title={`Map of ${content.venue.name}`} src={links.embed} className="mt-8 h-64 w-full grayscale sm:h-80" loading="lazy" />
        )}
        <a href={links.directions} target="_blank" rel="noopener noreferrer" className={`${button} mt-6`} style={{ borderColor: "var(--ink)" }}>
          Get directions
        </a>
      </div>
    ),
  });

  if (content.rsvpEnabled) {
    sections.push({
      title: "Répondez s’il vous plaît",
      body: (
        <div>
          <p className="mb-8 font-serif text-xl italic text-[var(--muted)]">{rsvpLine(content, closed)}</p>
          {!closed && <RsvpForm mode={mode} slug={slug} settings={content.rsvp} />}
        </div>
      ),
    });
  }

  return (
    <div className="relative" style={{ background: theme.stage }}>
      <div className="@container mx-auto max-w-[760px] bg-[var(--paper)]">
        <header>
          <div className="flex items-baseline justify-between gap-4 px-6 pt-8 font-sans text-[9px] uppercase tracking-[0.22em] sm:px-10 sm:tracking-[0.32em]">
            <span className="whitespace-nowrap">{features.scratch ? "N° 01" : numeric}</span>
            <span className="truncate">{(content.venue.city || content.venue.name).split(",")[0]}</span>
          </div>
          <div className="px-6 pt-6 sm:px-10">
            {content.greeting && <p className="font-sans text-[10px] uppercase tracking-[0.32em] text-[var(--muted)]">{content.greeting}</p>}
            <AnimatedText
              as="h1"
              text={content.couple.first.split(" ")[0] ?? content.couple.first}
              by="letter"
              onView={false}
              delay={0.2}
              stagger={0.05}
              className={`${nameClass} mt-2 uppercase leading-[0.88] tracking-[-0.02em]`}
              style={{ fontSize: nameSize }}
            />
            {content.couple.second && (
              <div className="flex items-end gap-3">
                <span className="pb-[0.08em] font-serif text-[min(9cqw,4rem)] italic leading-none" style={{ color: "var(--accent)" }}>
                  &amp;
                </span>
                <AnimatedText
                  as="h1"
                  text={content.couple.second.split(" ")[0] ?? content.couple.second}
                  by="letter"
                  onView={false}
                  delay={0.6}
                  stagger={0.05}
                  className={`${nameClass} uppercase leading-[0.88] tracking-[-0.02em]`}
                  style={{ fontSize: nameSize }}
                />
              </div>
            )}
          </div>
          <motion.div
            className="relative mt-8 aspect-[4/5] overflow-hidden sm:aspect-[16/11]"
            initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: 1.4, delay: 0.5, ease: EASE }}
          >
            <Parallax speed={0.1} className="absolute inset-x-0 -inset-y-[8%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt={`${firstNames(content)}`} className="h-full w-full object-cover grayscale" />
            </Parallax>
          </motion.div>
          {content.announcement && (
            <div className="px-6 pt-12 sm:px-10">
              <AnimatedText text={content.announcement} stagger={0.035} className="max-w-xl font-serif text-[1.65rem] leading-[1.35]" />
              <p className="mt-6 font-sans text-[10px] uppercase tracking-[0.3em]" style={{ color: "var(--accent)" }}>
                {[content.venue.name, content.venue.city].filter(Boolean).join(" · ")}
              </p>
            </div>
          )}
        </header>

        {sections.map((section, i) => (
          <Section key={section.title} index={i + 1} title={section.title}>
            {section.body}
          </Section>
        ))}

        {mode === "live" && slug && (
          <section className="border-t px-6 py-12 sm:px-10" style={{ borderColor: "var(--ink)" }}>
            <SharePanel path={`/i/${slug}`} dark={theme.ink} />
          </section>
        )}

        <footer className="border-t px-6 pb-24 pt-10 sm:px-10" style={{ borderColor: "var(--ink)" }}>
          <p className={`${nameClass} text-[min(12cqw,5rem)] uppercase leading-none tracking-[-0.02em]`}>{firstNames(content)}</p>
          <div className="mt-4 flex justify-between font-sans text-[9px] uppercase tracking-[0.3em] text-[var(--muted)]">
            <span>{numeric}</span>
            <span>An invitation by Solène Digital Studio</span>
          </div>
          {mode === "demo" && <DemoActions template={template} />}
        </footer>
      </div>
    </div>
  );
}
