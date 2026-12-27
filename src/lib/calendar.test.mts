import assert from "node:assert/strict";
import test from "node:test";
import { calendarFileName, calendarIcs } from "./calendar.ts";
import type { InvitationContent } from "./types.ts";

const content = {
  eventType: "wedding",
  couple: { first: "Aurore Delacroix", second: "Laurent Beaumont" },
  eventDate: "2027-06-26",
  eventTime: "16:00",
  venue: { name: "Château de Rosemont", address: "1 Allée des Roses", city: "Mont-Saint-Hilaire, Québec", mapQuery: "" },
} as InvitationContent;

test("calendar file includes week-before and day-before reminders", () => {
  const ics = calendarIcs(content, new Date("2026-12-20T21:00:00Z"));
  assert.match(ics, /DTSTART:20270626T160000/);
  assert.match(ics, /TRIGGER:-P7D/);
  assert.match(ics, /TRIGGER:-P1D/);
  assert.match(ics, /SUMMARY:Wedding of Aurore Delacroix & Laurent Beaumont/);
  assert.match(ics, /LOCATION:Château de Rosemont\\, 1 Allée des Roses\\, Mont-Saint-Hilaire\\, Québec/);
  assert.equal(calendarFileName(content), "aurore-laurent-2027-06-26.ics");
});
