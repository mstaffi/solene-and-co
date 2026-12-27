import type { Collection, EventType, InvitationFeatures, MealPreference, MomentId, NameFont, RsvpSettings } from "./types";

export const COLLECTIONS: { id: Collection; label: string; note: string }[] = [
  { id: "royal", label: "Royal", note: "Cinematic entrances · grand doors, gold, wax seals" },
  { id: "coquette", label: "Coquette", note: "Bows, ribbons, gingham and playful reveals" },
  { id: "editorial", label: "Editorial", note: "Oversized serif, photography, quiet modern motion" },
  { id: "celebration", label: "Celebration", note: "Rich colour, ornament and multi-day festivities" },
  { id: "holiday", label: "Holiday Collection", note: "Snowfall, twinkling lights and gifts to unwrap · the festive season" },
  { id: "classics", label: "Classics", note: "Timeless paper, wax seals, quiet motion" },
];

export const MOMENTS: { id: MomentId; label: string; line: string }[] = [
  { id: "grand-entrance", label: "Grand Entrance", line: "Doors that part, curtains that rise, a first look worthy of the day." },
  { id: "romantic-reveal", label: "Romantic Reveal", line: "Letters, seals and slow unveilings for an intimate opening." },
  { id: "floral-romance", label: "Floral Romance", line: "Gardens, roses and botanical artwork in bloom." },
  { id: "playful-celebration", label: "Playful Celebration", line: "Bows to untie, hearts to scratch, polaroids to flip." },
  { id: "modern-elegance", label: "Modern Elegance", line: "Oversized type, clean lines and photography first." },
  { id: "cultural-celebration", label: "Cultural Celebration", line: "Ornament, rich colour and many days of festivities." },
  { id: "black-tie", label: "Black Tie", line: "After-dark glamour in velvet, candlelight and gold." },
  { id: "fairytale", label: "Fairytale Experience", line: "Châteaux, starlight and clouds that part." },
];

/** Light paper colours customers may choose on templates that allow it. */
export const BACKGROUNDS: { value: string; label: string }[] = [
  { value: "#FBF7F0", label: "Ivory" },
  { value: "#F2E7DC", label: "Warm cream" },
  { value: "#FBEFF1", label: "Blush" },
  { value: "#F3EFF7", label: "Lavender mist" },
  { value: "#EEF1EA", label: "Sage mist" },
  { value: "#F4F1EC", label: "Gallery white" },
];

export const EVENT_TYPES: Record<
  EventType,
  { label: string; first: string; second: string; secondRequired: boolean; calendar: string }
> = {
  wedding: { label: "Wedding", first: "Partner one", second: "Partner two", secondRequired: true, calendar: "Wedding of" },
  engagement: { label: "Engagement party", first: "Partner one", second: "Partner two", secondRequired: true, calendar: "Engagement of" },
  anniversary: { label: "Anniversary", first: "Partner one", second: "Partner two", secondRequired: true, calendar: "Anniversary of" },
  birthday: { label: "Birthday", first: "Guest of honour", second: "Co-host (optional)", secondRequired: false, calendar: "Birthday of" },
  shower: { label: "Bridal or baby shower", first: "Guest of honour", second: "Co-host (optional)", secondRequired: false, calendar: "Shower for" },
  holiday: { label: "Christmas or holiday party", first: "Host", second: "Co-host (optional)", secondRequired: false, calendar: "Holiday party with" },
  dinner: { label: "Holiday family dinner", first: "Host or family name", second: "Co-host (optional)", secondRequired: false, calendar: "Holiday dinner with" },
  newyear: { label: "New Year’s Eve", first: "Host", second: "Co-host (optional)", secondRequired: false, calendar: "New Year’s Eve with" },
  celebration: { label: "Other celebration", first: "Host", second: "Co-host (optional)", secondRequired: false, calendar: "Celebration with" },
};

export const NAME_FONTS: { id: NameFont; label: string; className: string }[] = [
  { id: "display", label: "Fraunces · editorial serif", className: "font-display" },
  { id: "italiana", label: "Italiana · couture", className: "font-italiana" },
  { id: "script", label: "Pinyon · calligraphy", className: "font-script" },
];

export const ACCENTS: { value: string; label: string }[] = [
  { value: "#D9A0B2", label: "Dusty rose" },
  { value: "#A85E78", label: "Deep rose" },
  { value: "#DF9873", label: "Terracotta" },
  { value: "#B5653E", label: "Burnt terracotta" },
  { value: "#9C8AB4", label: "Lavender" },
  { value: "#B98A5E", label: "Antique gold" },
  { value: "#7A2E3A", label: "Oxblood" },
  { value: "#5E6B57", label: "Sage" },
];

export const MEALS: { value: MealPreference; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "pescatarian", label: "Pescatarian" },
  { value: "other", label: "Other" },
];

export const DEFAULT_FEATURES: InvitationFeatures = {
  countdown: true,
  calendar: true,
  schedule: true,
  map: true,
  gallery: true,
  scratch: false,
};

/** A reply can include the guest and one person they bring. */
export const MAX_PARTY_SIZE = 2;

export const DEFAULT_RSVP: RsvpSettings = {
  deadline: "",
  maxPartySize: MAX_PARTY_SIZE,
  askMeal: true,
  askDietary: false,
};

export function clampPartySize(value: number) {
  if (!Number.isFinite(value)) return DEFAULT_RSVP.maxPartySize;
  return Math.min(MAX_PARTY_SIZE, Math.max(1, Math.round(value)));
}

export function displayNames(couple: { first: string; second: string }, short = false) {
  return [couple.first, couple.second]
    .filter(Boolean)
    .map((name) => (short ? name.split(" ")[0] : name))
    .join(" & ");
}

export function rsvpClosed(settings: RsvpSettings, now = new Date()) {
  if (!settings.deadline) return false;
  return now.getTime() > new Date(`${settings.deadline}T23:59:59`).getTime();
}
