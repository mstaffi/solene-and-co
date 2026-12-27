import { NextResponse } from "next/server";
import { addRsvp, getPublishedInvitation } from "@/lib/invitations";
import { MEALS, clampPartySize, rsvpClosed } from "@/lib/options";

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

  try {
    const record = await addRsvp({
      invitationId: invitation.id,
      guestName,
      attending,
      guestsCount: coming ? Math.min(clampPartySize(settings.maxPartySize), Math.max(1, requested)) : 0,
      meal: coming && settings.askMeal ? MEALS.find((meal) => meal.value === body.meal)?.value ?? "standard" : null,
      dietary: coming && settings.askDietary ? text(body.dietary, 300) : "",
      message: text(body.message, 1000),
    });
    return NextResponse.json({ id: record.id });
  } catch {
    return NextResponse.json({ error: "We could not save your reply. Please try again." }, { status: 500 });
  }
}
