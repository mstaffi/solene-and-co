export type ReminderKind = "week" | "day";

export type ReminderRsvp = {
  guestName: string;
  email: string;
  attending: string;
  wantsReminder: boolean;
  createdAt: string;
};

export type ReminderGuest = {
  name: string;
  email: string;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function isEmail(value: string) {
  return value.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function normalizeGuestName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Calendar date in America/Toronto, where the studio and sample events are based. */
export function torontoDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function daysUntil(eventDate: string, today = torontoDate()) {
  if (!DATE.test(eventDate) || !DATE.test(today)) return null;
  const start = Date.parse(`${today}T12:00:00Z`);
  const end = Date.parse(`${eventDate}T12:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  return Math.round((end - start) / 86_400_000);
}

/**
 * Week-before notes go out from seven days ahead through two days ahead, so a
 * missed morning still sends. The day-before note goes out the day before and
 * again on the morning of the event if that note has not been sent yet.
 */
export function dueReminderKinds(eventDate: string, today = torontoDate()): ReminderKind[] {
  const days = daysUntil(eventDate, today);
  if (days === null || days < 0) return [];
  const kinds: ReminderKind[] = [];
  if (days >= 2 && days <= 7) kinds.push("week");
  if (days <= 1) kinds.push("day");
  return kinds;
}

function latestRsvps(rsvps: ReminderRsvp[]) {
  const byEmail = new Map<string, ReminderRsvp>();
  const byName = new Map<string, ReminderRsvp>();
  const ordered = [...rsvps].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const rsvp of ordered) {
    const email = normalizeEmail(rsvp.email);
    if (email) byEmail.set(email, rsvp);
    byName.set(normalizeGuestName(rsvp.guestName), rsvp);
  }
  return { byEmail, byName };
}

/** Emails that should receive the next reminder for one invitation. */
export function reminderRecipients(input: {
  rsvps: ReminderRsvp[];
  guests: ReminderGuest[];
  optedOut: string[];
}) {
  const optedOut = new Set(input.optedOut.map(normalizeEmail).filter(Boolean));
  const { byEmail, byName } = latestRsvps(input.rsvps);
  const recipients = new Set<string>();

  for (const [email, rsvp] of byEmail) {
    if (rsvp.attending === "yes" && rsvp.wantsReminder && isEmail(email) && !optedOut.has(email)) {
      recipients.add(email);
    }
  }

  for (const guest of input.guests) {
    const email = normalizeEmail(guest.email);
    if (!isEmail(email) || optedOut.has(email)) continue;
    const replyByEmail = byEmail.get(email);
    const replyByName = byName.get(normalizeGuestName(guest.name));
    if (replyByEmail?.attending === "no" || replyByName?.attending === "no") continue;
    recipients.add(email);
  }

  return [...recipients].sort();
}
