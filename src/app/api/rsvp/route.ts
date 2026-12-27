import { NextResponse } from "next/server";
import { addRsvp, getGuestByInvite, getPublishedInvitation } from "@/lib/invitations";
import { normalizeInviteCode } from "@/lib/invite";
import { MEALS, clampPartySize, rsvpClosed } from "@/lib/options";

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const slug = text(body?.slug, 120);
  const invite = normalizeInviteCode(body?.invite);
  if (!slug) return NextResponse.json({ error: "Missing invitation." }, { status: 400 });
  if (!invite) {
    return NextResponse.json({ error: "Please reply from the personal link that was sent to you." }, { status: 403 });
  }
  if (body?.attending !== "yes" && body?.attending !== "no") {
    return NextResponse.json({ error: "Please tell us whether you will attend." }, { status: 400 });
  }

  const invitation = await getPublishedInvitation(slug);
  if (!invitation || !invitation.content.rsvpEnabled) {
    return NextResponse.json({ error: "This invitation is not accepting replies." }, { status: 404 });
  }
  const guest = await getGuestByInvite(invitation.id, invite);
  if (!guest) {
    return NextResponse.json({ error: "This link is not on the guest list." }, { status: 403 });
  }
  const settings = invitation.content.rsvp;
  if (rsvpClosed(settings)) {
    return NextResponse.json({ error: "Replies for this invitation have closed." }, { status: 410 });
  }

  const attending = body.attending;
  const coming = attending === "yes";
  const requested = Math.round(Number(body.guestsCount) || 1);
  const partyLimit = Math.min(clampPartySize(settings.maxPartySize), clampPartySize(guest.partySize));

  try {
    const record = await addRsvp({
      invitationId: invitation.id,
      guestName: guest.name,
      attending,
      guestsCount: coming ? Math.min(partyLimit, Math.max(1, requested)) : 0,
      meal: coming && settings.askMeal ? MEALS.find((meal) => meal.value === body.meal)?.value ?? "standard" : null,
      dietary: coming && settings.askDietary ? text(body.dietary, 300) : "",
      message: text(body.message, 1000),
    });
    return NextResponse.json({ id: record.id });
  } catch {
    return NextResponse.json({ error: "We could not save your reply. Please try again." }, { status: 500 });
  }
}
