import assert from "node:assert/strict";
import test from "node:test";
import { daysUntil, dueReminderKinds, reminderRecipients } from "./reminder-schedule.ts";

test("counts calendar days until the event", () => {
  assert.equal(daysUntil("2026-12-27", "2026-12-20"), 7);
  assert.equal(daysUntil("2026-12-21", "2026-12-20"), 1);
  assert.equal(daysUntil("2026-12-20", "2026-12-20"), 0);
  assert.equal(daysUntil("2026-12-19", "2026-12-20"), -1);
  assert.equal(daysUntil("not-a-date", "2026-12-20"), null);
});

test("sends the week-before note inside the week and the day-before note on the last day", () => {
  assert.deepEqual(dueReminderKinds("2026-12-28", "2026-12-20"), []);
  assert.deepEqual(dueReminderKinds("2026-12-27", "2026-12-20"), ["week"]);
  assert.deepEqual(dueReminderKinds("2026-12-22", "2026-12-20"), ["week"]);
  assert.deepEqual(dueReminderKinds("2026-12-21", "2026-12-20"), ["day"]);
  assert.deepEqual(dueReminderKinds("2026-12-20", "2026-12-20"), ["day"]);
  assert.deepEqual(dueReminderKinds("2026-12-19", "2026-12-20"), []);
});

test("reminds guests who asked, and guest-list emails that have not declined", () => {
  const recipients = reminderRecipients({
    rsvps: [
      {
        guestName: "Camille",
        email: "Camille@Example.com",
        attending: "yes",
        wantsReminder: true,
        createdAt: "2026-12-01T12:00:00Z",
      },
      {
        guestName: "Noor",
        email: "noor@example.com",
        attending: "yes",
        wantsReminder: false,
        createdAt: "2026-12-01T12:00:00Z",
      },
      {
        guestName: "Julien",
        email: "julien@example.com",
        attending: "no",
        wantsReminder: true,
        createdAt: "2026-12-02T12:00:00Z",
      },
      {
        guestName: "Amina",
        email: "",
        attending: "no",
        wantsReminder: false,
        createdAt: "2026-12-02T12:00:00Z",
      },
    ],
    guests: [
      { name: "Camille", email: "camille@example.com" },
      { name: "Amina", email: "amina@example.com" },
      { name: "Leila", email: "leila@example.com" },
      { name: "Stopped", email: "stopped@example.com" },
    ],
    optedOut: ["stopped@example.com"],
  });

  assert.deepEqual(recipients, ["camille@example.com", "leila@example.com"]);
});
