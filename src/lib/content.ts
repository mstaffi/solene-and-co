import { ACCENTS, BACKGROUNDS, DEFAULT_FEATURES, DEFAULT_RSVP, EVENT_TYPES, NAME_FONTS, clampPartySize } from "./options";
import { MUSIC_TRACKS } from "./templates";
import type { CelebrationEvent, EventType, InvitationContent, InvitationFeatures, ScheduleItem } from "./types";

/** Accepts YouTube and Vimeo links in their common shapes and returns a canonical URL, or null. */
export function canonicalVideo(value: string): string | null {
  const input = value.trim();
  if (!input) return null;
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\.|^m\./, "");
  let youtube: string | null = null;
  if (host === "youtu.be") youtube = url.pathname.slice(1);
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    youtube = url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/)?.[1] ?? null;
  }
  if (youtube && /^[\w-]{11}$/.test(youtube)) return `https://www.youtube.com/watch?v=${youtube}`;
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = url.pathname.match(/(\d{6,12})/)?.[1];
    if (id) return `https://vimeo.com/${id}`;
  }
  return null;
}

/** The privacy-friendly embed URL for a canonical video link. */
export function videoEmbed(video: string) {
  const youtube = video.match(/[?&]v=([\w-]{11})/)?.[1];
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube}?rel=0&modestbranding=1&playsinline=1`;
  const vimeo = video.match(/vimeo\.com\/(\d+)/)?.[1];
  if (vimeo) return `https://player.vimeo.com/video/${vimeo}?dnt=1`;
  return null;
}

function text(value: unknown, max: number, fallback = "") {
  return typeof value === "string" ? value.trim().slice(0, max) : fallback;
}

function flag(value: unknown, fallback: boolean) {
  return typeof value === "boolean" ? value : fallback;
}

const IMAGE_PATH = /^\/(invitations|templates|media)\/[\w.-]+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function validDate(value: string) {
  return DATE.test(value) && !Number.isNaN(new Date(`${value}T12:00:00`).getTime());
}

/** Fills in fields added after an invitation was first saved. Does not validate. */
export function normalizeContent(input: InvitationContent): InvitationContent {
  const raw = input as Partial<InvitationContent>;
  return {
    ...input,
    eventType: raw.eventType && raw.eventType in EVENT_TYPES ? raw.eventType : "wedding",
    description: raw.description ?? "",
    nameFont: raw.nameFont ?? null,
    accent: raw.accent ?? null,
    musicTrack: raw.musicTrack ?? null,
    features: { ...DEFAULT_FEATURES, ...raw.features },
    scratchShape: raw.scratchShape === "circle" ? "circle" : "heart",
    events: raw.events ?? [],
    video: raw.video ?? "",
    background: raw.background ?? null,
    rsvp: {
      ...DEFAULT_RSVP,
      ...raw.rsvp,
      maxPartySize: clampPartySize(Number(raw.rsvp?.maxPartySize ?? DEFAULT_RSVP.maxPartySize)),
    },
    schedule: raw.schedule ?? [],
    photos: raw.photos ?? [],
  };
}

export function sanitizeContent(
  input: unknown,
): { content: InvitationContent } | { error: string } {
  const raw = (input ?? {}) as Record<string, unknown>;
  const couple = (raw.couple ?? {}) as Record<string, unknown>;
  const venue = (raw.venue ?? {}) as Record<string, unknown>;
  const features = (raw.features ?? {}) as Record<string, unknown>;
  const rsvp = (raw.rsvp ?? {}) as Record<string, unknown>;

  const eventType = (typeof raw.eventType === "string" && raw.eventType in EVENT_TYPES
    ? raw.eventType
    : "wedding") as EventType;
  const labels = EVENT_TYPES[eventType];

  const first = text(couple.first, 80);
  const second = text(couple.second, 80);
  if (!first) return { error: `Please enter the ${labels.first.toLowerCase()}'s name.` };
  if (labels.secondRequired && !second) return { error: "Please enter both names." };

  const eventDate = text(raw.eventDate, 10);
  if (!validDate(eventDate)) return { error: "Please choose a valid event date." };

  const eventTime = text(raw.eventTime, 5, "16:00");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(eventTime)) return { error: "Please choose a valid event time." };

  const venueName = text(venue.name, 120);
  if (!venueName) return { error: "Please enter the venue name." };

  const schedule: ScheduleItem[] = Array.isArray(raw.schedule)
    ? raw.schedule
        .slice(0, 12)
        .map((item) => {
          const row = (item ?? {}) as Record<string, unknown>;
          return {
            time: text(row.time, 24),
            title: text(row.title, 80),
            location: text(row.location, 120),
            detail: text(row.detail, 160),
          };
        })
        .filter((item) => item.time || item.title)
    : [];
  const incomplete = schedule.find((item) => !item.time || !item.title);
  if (incomplete) return { error: "Each schedule moment needs both a time and a title." };

  const photos = Array.isArray(raw.photos)
    ? raw.photos
        .filter((photo): photo is string => typeof photo === "string" && IMAGE_PATH.test(photo))
        .slice(0, 12)
    : [];

  const heroCandidate = text(raw.heroImage, 200);
  const heroImage = IMAGE_PATH.test(heroCandidate) ? heroCandidate : photos[0] ?? "";

  const city = text(venue.city, 120);

  const nameFont = NAME_FONTS.find((font) => font.id === raw.nameFont)?.id ?? null;
  const accent = ACCENTS.find((item) => item.value === raw.accent)?.value ?? null;
  const musicTrack = MUSIC_TRACKS.find((track) => track.id === raw.musicTrack)?.id ?? null;

  const cleanFeatures = Object.fromEntries(
    (Object.keys(DEFAULT_FEATURES) as (keyof InvitationFeatures)[]).map((key) => [
      key,
      flag(features[key], DEFAULT_FEATURES[key]),
    ]),
  ) as InvitationFeatures;

  const events: CelebrationEvent[] = [];
  if (Array.isArray(raw.events)) {
    for (const item of raw.events.slice(0, 8)) {
      const row = (item ?? {}) as Record<string, unknown>;
      const event = {
        id: /^[\w-]{1,40}$/.test(String(row.id)) ? String(row.id) : `e${events.length + 1}`,
        title: text(row.title, 80),
        date: text(row.date, 10),
        time: text(row.time, 5),
        venue: text(row.venue, 120),
        address: text(row.address, 200),
        description: text(row.description, 400),
      };
      if (!event.title && !event.date && !event.venue) continue;
      if (!event.title) return { error: "Each event needs a name, such as “Welcome dinner”." };
      if (!validDate(event.date)) return { error: `Please choose a valid date for “${event.title}”.` };
      if (event.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time)) return { error: `Please choose a valid time for “${event.title}”.` };
      events.push(event);
    }
  }

  const videoInput = text(raw.video, 300);
  const video = videoInput ? canonicalVideo(videoInput) : "";
  if (video === null) return { error: "Please paste a YouTube or Vimeo link for the video." };

  const background = BACKGROUNDS.find((item) => item.value === raw.background)?.value ?? null;

  const deadline = text(rsvp.deadline, 10);
  if (deadline && !validDate(deadline)) return { error: "Please choose a valid RSVP deadline." };
  if (deadline && deadline > eventDate) return { error: "The RSVP deadline must be on or before the event date." };
  const maxPartySize = Math.round(Number(rsvp.maxPartySize));

  return {
    content: {
      eventType,
      couple: { first, second },
      greeting: text(raw.greeting, 120),
      announcement: text(raw.announcement, 600),
      description: text(raw.description, 1200),
      eventDate,
      eventTime,
      venue: {
        name: venueName,
        address: text(venue.address, 160),
        city,
        mapQuery: text(venue.mapQuery, 200),
      },
      schedule,
      photos,
      heroImage,
      nameFont,
      accent,
      musicTrack,
      features: cleanFeatures,
      scratchShape: raw.scratchShape === "circle" ? "circle" : "heart",
      events: events.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)),
      video,
      background,
      rsvp: {
        deadline,
        maxPartySize: clampPartySize(maxPartySize),
        askMeal: flag(rsvp.askMeal, DEFAULT_RSVP.askMeal),
        askDietary: flag(rsvp.askDietary, DEFAULT_RSVP.askDietary),
      },
      rsvpEnabled: raw.rsvpEnabled !== false,
      musicEnabled: raw.musicEnabled !== false,
    },
  };
}
