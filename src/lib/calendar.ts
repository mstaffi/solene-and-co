import type { InvitationContent } from "./types";

const CALENDAR_LABEL: Record<InvitationContent["eventType"], string> = {
  wedding: "Wedding of",
  engagement: "Engagement of",
  anniversary: "Anniversary of",
  birthday: "Birthday of",
  shower: "Shower for",
  holiday: "Holiday party with",
  dinner: "Holiday dinner with",
  newyear: "New Year’s Eve with",
  celebration: "Celebration with",
};

function calendarStamp(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}

function escapeIcs(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function calendarTitle(content: InvitationContent) {
  const names = [content.couple.first, content.couple.second].filter(Boolean).join(" & ");
  return `${CALENDAR_LABEL[content.eventType]} ${names}`.trim();
}

/** Calendar file with a reminder one week before and another the day before. */
export function calendarIcs(content: InvitationContent, now = new Date()) {
  const start = `${content.eventDate.replaceAll("-", "")}T${(content.eventTime || "00:00").replace(":", "")}00`;
  const endDate = new Date(`${content.eventDate}T${content.eventTime || "00:00"}:00`);
  endDate.setHours(endDate.getHours() + 6);
  const title = calendarTitle(content);
  const location = [content.venue.name, content.venue.address, content.venue.city].filter(Boolean).join(", ");
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const uid = `${content.eventDate}-${content.eventTime || "event"}@solene-and-co`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Solene Digital Studio//Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start}`,
    `DTEND:${calendarStamp(endDate)}`,
    `SUMMARY:${escapeIcs(title)}`,
    location ? `LOCATION:${escapeIcs(location)}` : "",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcs(`One week until ${title}`)}`,
    "TRIGGER:-P7D",
    "END:VALARM",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcs(`Tomorrow: ${title}`)}`,
    "TRIGGER:-P1D",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .filter((line) => line !== "")
    .join("\r\n");
}

export function calendarFileName(content: InvitationContent) {
  const names = [content.couple.first, content.couple.second]
    .filter(Boolean)
    .map((name) => name.split(" ")[0]?.toLowerCase())
    .join("-");
  return `${names || "invitation"}-${content.eventDate}.ics`;
}
