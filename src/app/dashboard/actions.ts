"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { addGuest, getOwnedInvitation, removeGuest, setPublished, unlockInvitation } from "@/lib/invitations";
import { isSiteOwner } from "@/lib/owner";
import { sendDueRemindersForInvitation } from "@/lib/reminders";

export async function publishAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/dashboard");
  const id = String(formData.get("invitationId") ?? "");
  const invitation = await getOwnedInvitation(id, user.id);
  if (!invitation) redirect("/dashboard");
  if (!invitation.plan) {
    if (!isSiteOwner(user.email)) redirect(`/checkout/${id}`);
    const granted = await unlockInvitation(invitation.id, "signature");
    if (!granted) redirect("/dashboard");
  }
  const result = await setPublished(id, user.id, true);
  if ("error" in result) redirect(`/checkout/${id}`);
  redirect(`/dashboard?published=${result.invitation.slug}`);
}

export async function unpublishAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/dashboard");
  const id = String(formData.get("invitationId") ?? "");
  await setPublished(id, user.id, false);
  redirect("/dashboard");
}

export type GuestFormState = { error?: string; ok?: boolean };

export async function addGuestAction(_state: GuestFormState, formData: FormData): Promise<GuestFormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };
  const invitationId = String(formData.get("invitationId") ?? "");
  const invitation = await getOwnedInvitation(invitationId, user.id);
  if (!invitation) return { error: "Invitation not found." };

  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 160);
  const partySize = Math.round(Number(formData.get("partySize")) || 1);
  if (!name) return { error: "Please enter the guest's name." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email address looks incomplete." };
  if (partySize < 1 || partySize > 10) return { error: "Party size must be between 1 and 10." };

  await addGuest({ invitationId, ownerId: user.id, name, email, partySize });
  if (email) {
    await sendDueRemindersForInvitation(invitation, email).catch((error) => {
      console.error("Could not send the reminder due after adding a guest", error);
    });
  }
  revalidatePath(`/dashboard/${invitationId}/guests`);
  return { ok: true };
}

export async function removeGuestAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/dashboard");
  const invitationId = String(formData.get("invitationId") ?? "");
  await removeGuest(String(formData.get("guestId") ?? ""), invitationId, user.id);
  revalidatePath(`/dashboard/${invitationId}/guests`);
}
