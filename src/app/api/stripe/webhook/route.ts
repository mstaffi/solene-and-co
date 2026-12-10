import { NextResponse } from "next/server";
import { findOrder, markOrderPaid, markOrderUnpaid, unlockInvitation } from "@/lib/invitations";
import { verifyWebhook, type CheckoutSessionObject } from "@/lib/stripe";

async function confirmPayment(session: CheckoutSessionObject) {
  if (session.payment_status !== "paid") return;
  const orderId = session.metadata?.order_id ?? session.client_reference_id ?? "";
  const order = await findOrder({ id: orderId });
  if (!order) return;
  if (session.amount_total !== order.amountCents || session.currency !== order.currency) {
    console.error(`Stripe amount mismatch for order ${order.id}`);
    return;
  }
  const paid = await markOrderPaid(order.id, session.id);
  if (paid) await unlockInvitation(paid.invitationId, paid.plan);
}

export async function POST(request: Request) {
  const payload = await request.text();
  const event = verifyWebhook(payload, request.headers.get("stripe-signature"));
  if (!event) return NextResponse.json({ error: "Invalid signature." }, { status: 400 });

  const session = event.data.object;
  const orderId = session.metadata?.order_id ?? session.client_reference_id ?? "";

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await confirmPayment(session);
      break;
    case "checkout.session.async_payment_failed":
      await markOrderUnpaid(orderId, "failed");
      break;
    case "checkout.session.expired":
      await markOrderUnpaid(orderId, "expired");
      break;
  }
  return NextResponse.json({ received: true });
}
