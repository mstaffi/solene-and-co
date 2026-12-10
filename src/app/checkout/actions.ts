"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { createOrder, getOwnedInvitation, updateOrder } from "@/lib/invitations";
import { createCheckoutSession, stripeEnabled } from "@/lib/stripe";
import { PLANS, getTemplate } from "@/lib/templates";
import type { Plan } from "@/lib/types";

function isPlan(value: unknown): value is Plan {
  return value === "essential" || value === "signature" || value === "bespoke";
}

export async function startCheckoutAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/dashboard");

  const invitationId = String(formData.get("invitationId") ?? "");
  const plan = formData.get("plan");
  const invitation = await getOwnedInvitation(invitationId, user.id);
  if (!invitation || !isPlan(plan)) redirect("/dashboard");
  if (invitation.plan) redirect(`/dashboard?paid=${invitation.id}`);
  if (!stripeEnabled()) redirect(`/checkout/${invitation.id}?error=unavailable`);

  const details = PLANS[plan];
  const headerList = await headers();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ??
    headerList.get("origin") ??
    `https://${headerList.get("host") ?? "localhost:3000"}`;
  const template = getTemplate(invitation.templateId);

  let checkoutUrl: string;
  try {
    const order = await createOrder({
      userId: user.id,
      invitationId: invitation.id,
      plan,
      amountCents: details.amountCents,
      currency: "cad",
      provider: "stripe",
    });
    const session = await createCheckoutSession({
      orderId: order.id,
      invitationId: invitation.id,
      amountCents: details.amountCents,
      productName: `Solène Digital Studio ${details.name} · ${template?.name ?? "Invitation"}`,
      customerEmail: user.email,
      successUrl: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${origin}/checkout/${invitation.id}?canceled=1`,
    });
    await updateOrder(order.id, { stripeSessionId: session.id });
    checkoutUrl = session.url;
  } catch (error) {
    console.error("Stripe checkout failed", error);
    redirect(`/checkout/${invitation.id}?error=stripe`);
  }
  redirect(checkoutUrl);
}
