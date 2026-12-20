import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOwnedInvitation, setPublished, unlockInvitation } from "@/lib/invitations";
import { isSiteOwner } from "@/lib/owner";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { invitationId?: unknown } | null;
  const invitationId = typeof body?.invitationId === "string" ? body.invitationId : "";
  const invitation = await getOwnedInvitation(invitationId, user.id);
  if (!invitation) return NextResponse.json({ error: "Invitation not found." }, { status: 404 });

  if (!invitation.plan) {
    if (!isSiteOwner(user.email)) {
      return NextResponse.json({ error: "Payment is required before publishing." }, { status: 402 });
    }
    const granted = await unlockInvitation(invitation.id, "signature");
    if (!granted) return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
  }

  const result = await setPublished(invitation.id, user.id, true);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 402 });
  return NextResponse.json({ slug: result.invitation.slug, status: result.invitation.status });
}
