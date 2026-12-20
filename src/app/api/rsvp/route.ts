import { NextResponse } from "next/server";
import { addRsvp, getPublishedInvitation } from "@/lib/invitations";
import { MEALS, rsvpClosed } from "@/lib/options";
import { isEmail, normalizeEmail } from "@/lib/reminder-schedule";
import { sendDueRemindersForInvitation } from "@/lib/reminders";

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const slug = text(body?.slug, 120);
  const guestName = text(body?.guestName, 120);
  if (!slug) return NextResponse.json({ error: "Missing invitation." }, { status: 400 });
  if (!guestName) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (body?.attending !== "yes" && body?.attending !== "no") {
    return NextResponse.json({ error: "Please tell us whether you will attend." }, { status: 400 });
  }

  const invitation = await getPublishedInvitation(slug);
  if (!invitation || !invitation.content.rsvpEnabled) {
    return NextResponse.json({ error: "This invitation is not accepting replies." }, { status: 404 });
  }
  const settings = invitation.content.rsvp;
  if (rsvpClosed(settings)) {
    return NextResponse.json({ error: "Replies for this invitation have closed." }, { status: 410 });
  }

  const attending = body.attending;
  const coming = attending === "yes";
  const requested = Math.round(Number(body.guestsCount) || 1);
  const email = normalizeEmail(text(body.email, 160));
  const wantsReminder = coming && body.wantsReminder === true;
  if (email && !isEmail(email)) {
    return NextResponse.json({ error: "That email address looks incomplete." }, { status: 400 });
  }
  if (wantsReminder && !email) {
    return NextResponse.json({ error: "Please enter an email so we can send the reminder." }, { status: 400 });
  }

  try {
    const record = await addRsvp({
      invitationId: invitation.id,
      guestName,
      attending,
      guestsCount: coming ? Math.min(settings.maxPartySize, Math.max(1, requested)) : 0,
      meal: coming && settings.askMeal ? MEALS.find((meal) => meal.value === body.meal)?.value ?? "standard" : null,
      dietary: coming && settings.askDietary ? text(body.dietary, 300) : "",
      message: text(body.message, 1000),
      email,
      wantsReminder,
    });
    if (wantsReminder) {
      await sendDueRemindersForInvitation(invitation, email).catch((error) => {
        console.error("Could not send the reminder due after this reply", error);
      });
    }
    return NextResponse.json({ id: record.id });
  } catch (error) {
    const message = error instanceof Error && error.message.startsWith("Reminders are not ready")
      ? error.message
      : "We could not save your reply. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
