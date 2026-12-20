import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { formatLongDate, formatTime } from "@/components/invitation/format";
import { check, db, required } from "./db";
import { getInvitation, listGuests, listPublishedInvitations, listRsvps } from "./invitations";
import { displayNames } from "./options";
import {
  dueReminderKinds,
  isEmail,
  normalizeEmail,
  reminderRecipients,
  type ReminderKind,
} from "./reminder-schedule";
import type { Invitation } from "./types";

type SendRow = {
  email: string;
  kind: ReminderKind;
};

type OptOutRow = {
  email: string;
};

export function remindersConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM && process.env.CRON_SECRET);
}

export function publicSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured) return configured;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "https://solene-and-co.vercel.app";
}

export function reminderToken(invitationId: string, email: string, secret = process.env.CRON_SECRET ?? "") {
  return createHmac("sha256", secret).update(`${invitationId}:${normalizeEmail(email)}`).digest("hex");
}

export function reminderTokenMatches(invitationId: string, email: string, token: string) {
  const secret = process.env.CRON_SECRET ?? "";
  if (!secret || !/^[0-9a-f]{64}$/i.test(token)) return false;
  const expected = Buffer.from(reminderToken(invitationId, email, secret), "hex");
  const given = Buffer.from(token, "hex");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function unsubscribeUrl(invitationId: string, email: string) {
  const params = new URLSearchParams({
    invitation: invitationId,
    email: normalizeEmail(email),
    token: reminderToken(invitationId, email),
  });
  return `${publicSiteUrl()}/reminders/stop?${params.toString()}`;
}

export async function recordReminderOptOut(invitationId: string, email: string) {
  const invitation = await getInvitation(invitationId);
  if (!invitation) return false;
  const normalized = normalizeEmail(email);
  if (!isEmail(normalized)) return false;
  check(
    await db()
      .from("reminder_opt_outs")
      .upsert({ invitation_id: invitation.id, email: normalized }, { onConflict: "invitation_id,email" }),
  );
  return true;
}

export async function sendDueReminders() {
  if (!remindersConfigured()) {
    return { error: "Reminders need RESEND_API_KEY, RESEND_FROM, and CRON_SECRET.", sent: 0, failed: 0 };
  }
  const invitations = await listPublishedInvitations();
  let sent = 0;
  let failed = 0;
  for (const invitation of invitations) {
    const result = await sendDueRemindersForInvitation(invitation);
    sent += result.sent;
    failed += result.failed;
  }
  return { invitations: invitations.length, sent, failed };
}

export async function sendDueRemindersForInvitation(invitation: Invitation, onlyEmail?: string) {
  if (invitation.status !== "published" || !remindersConfigured()) return { sent: 0, failed: 0 };
  const kinds = dueReminderKinds(invitation.content.eventDate);
  if (kinds.length === 0) return { sent: 0, failed: 0 };

  const [rsvps, guests, sends, optOuts] = await Promise.all([
    listRsvps(invitation.id),
    listGuests(invitation.id),
    listReminderSends(invitation.id),
    listReminderOptOuts(invitation.id),
  ]);
  const already = new Set(sends.map((row) => `${normalizeEmail(row.email)}:${row.kind}`));
  const recipients = reminderRecipients({
    rsvps: rsvps.map((rsvp) => ({
      guestName: rsvp.guestName,
      email: rsvp.email,
      attending: rsvp.attending,
      wantsReminder: rsvp.wantsReminder,
      createdAt: rsvp.createdAt,
    })),
    guests,
    optedOut: optOuts,
  }).filter((email) => !onlyEmail || email === normalizeEmail(onlyEmail));

  let sent = 0;
  let failed = 0;
  for (const email of recipients) {
    for (const kind of kinds) {
      if (already.has(`${email}:${kind}`)) continue;
      try {
        await deliverReminder(invitation, email, kind);
        await recordReminderSend(invitation.id, email, kind);
        already.add(`${email}:${kind}`);
        sent += 1;
      } catch (error) {
        failed += 1;
        console.error("Reminder email failed", invitation.id, kind, error);
      }
    }
  }
  return { sent, failed };
}

async function listReminderSends(invitationId: string) {
  return required(
    await db()
      .from("reminder_sends")
      .select("email, kind")
      .eq("invitation_id", invitationId)
      .returns<SendRow[]>(),
  );
}

async function listReminderOptOuts(invitationId: string) {
  const rows = required(
    await db()
      .from("reminder_opt_outs")
      .select("email")
      .eq("invitation_id", invitationId)
      .returns<OptOutRow[]>(),
  );
  return rows.map((row) => row.email);
}

async function recordReminderSend(invitationId: string, email: string, kind: ReminderKind) {
  const result = await db().from("reminder_sends").insert({
    invitation_id: invitationId,
    email: normalizeEmail(email),
    kind,
  });
  if (result.error?.code === "23505") return;
  check(result);
}

async function deliverReminder(invitation: Invitation, email: string, kind: ReminderKind) {
  const { content } = invitation;
  const names = displayNames(content.couple);
  const date = formatLongDate(content.eventDate);
  const time = content.eventTime ? formatTime(content.eventTime) : "";
  const place = [content.venue.name, content.venue.address, content.venue.city].filter(Boolean).join(", ");
  const invitationUrl = `${publicSiteUrl()}/i/${invitation.slug}`;
  const stopUrl = unsubscribeUrl(invitation.id, email);
  const when = kind === "day" ? "tomorrow" : "in one week";
  const subject = kind === "day" ? `Tomorrow: ${names}` : `One week away: ${names}`;
  const lines = [
    `${names} ${kind === "day" ? "is tomorrow" : "is one week away"}.`,
    "",
    date + (time ? ` at ${time}` : ""),
    place,
    "",
    `Open the invitation: ${invitationUrl}`,
    "",
    `Stop these reminders: ${stopUrl}`,
  ].filter((line, index, all) => line !== "" || all[index - 1] !== "");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM,
      to: [email],
      subject,
      text: lines.join("\n"),
      html: reminderHtml({ names, date, time, place, invitationUrl, stopUrl, when }),
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Resend rejected the reminder (${response.status}) ${detail}`.trim());
  }
}

function reminderHtml(input: {
  names: string;
  date: string;
  time: string;
  place: string;
  invitationUrl: string;
  stopUrl: string;
  when: string;
}) {
  const names = escapeHtml(input.names);
  const date = escapeHtml(input.date);
  const time = input.time ? ` at ${escapeHtml(input.time)}` : "";
  const place = input.place ? `<p style="margin:8px 0 0;color:#5c5348;">${escapeHtml(input.place)}</p>` : "";
  return `<!doctype html>
<html>
  <body style="margin:0;background:#f7f1e8;color:#2a2218;font-family:Georgia,serif;">
    <div style="max-width:520px;margin:0 auto;padding:36px 24px;">
      <p style="margin:0;font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#8a7350;">A reminder</p>
      <h1 style="margin:12px 0 0;font-weight:normal;font-size:32px;">${names}</h1>
      <p style="margin:16px 0 0;font-size:18px;">The celebration is ${escapeHtml(input.when)}.</p>
      <p style="margin:18px 0 0;font-size:18px;">${date}${time}</p>
      ${place}
      <p style="margin:28px 0 0;"><a href="${escapeHtml(input.invitationUrl)}" style="color:#2a2218;">Open the invitation</a></p>
      <p style="margin:28px 0 0;font-family:Arial,sans-serif;font-size:12px;color:#7a7064;"><a href="${escapeHtml(input.stopUrl)}" style="color:#7a7064;">Stop these reminders</a></p>
    </div>
  </body>
</html>`;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    if (char === "&") return "&amp;";
    if (char === "<") return "&lt;";
    if (char === ">") return "&gt;";
    if (char === '"') return "&quot;";
    return "&#39;";
  });
}
