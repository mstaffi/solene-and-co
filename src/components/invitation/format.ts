import type { InvitationContent } from "@/lib/types";

export function formatLongDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-CA", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function dateParts(value: string) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-CA", options).format(date);
  return {
    weekday: part({ weekday: "long" }),
    month: part({ month: "long" }),
    day: part({ day: "numeric" }),
    year: part({ year: "numeric" }),
  };
}

export function formatTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  if (Number.isNaN(hours)) return value;
  const suffix = hours >= 12 ? "pm" : "am";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes ?? 0).padStart(2, "0")} ${suffix}`;
}

export function mapLinks(content: InvitationContent) {
  const query = encodeURIComponent(
    content.venue.mapQuery || [content.venue.name, content.venue.city].filter(Boolean).join(", "),
  );
  return {
    embed: `https://maps.google.com/maps?q=${query}&z=13&output=embed`,
    directions: `https://www.google.com/maps/search/?api=1&query=${query}`,
  };
}

export function firstNames(content: InvitationContent) {
  return [content.couple.first, content.couple.second]
    .filter(Boolean)
    .map((name) => name.trim().split(/\s+/)[0])
    .join(" & ");
}

export function rsvpLine(content: InvitationContent, closed: boolean) {
  if (closed) return "Replies for this invitation have closed.";
  if (content.rsvp.deadline) return `Kindly reply by ${formatLongDate(content.rsvp.deadline)}.`;
  return "We would be honoured to save you a seat.";
}
