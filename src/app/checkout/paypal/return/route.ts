import { NextResponse } from "next/server";
import { findOrder, markOrderPaid, unlockInvitation } from "@/lib/invitations";
import { capturePaypalOrder } from "@/lib/paypal";
import { paypalOrderIsPaid } from "@/lib/paypal-order";

function originFrom(request: Request) {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  return new URL(request.url).origin;
}

function checkoutError(origin: string, invitationId: string) {
  return NextResponse.redirect(`${origin}/checkout/${invitationId}?error=paypal`);
}

export async function GET(request: Request) {
  const origin = originFrom(request);
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!/^[A-Za-z0-9]+$/.test(token)) {
    return NextResponse.redirect(`${origin}/dashboard`);
  }

  const order = await findOrder({ stripeSessionId: token });
  if (!order) return NextResponse.redirect(`${origin}/dashboard`);
  if (order.status === "paid") {
    return NextResponse.redirect(`${origin}/checkout/success?session_id=${token}`);
  }

  try {
    const captured = await capturePaypalOrder(token);
    const paid =
      captured &&
      paypalOrderIsPaid(captured, {
        orderId: order.id,
        amountCents: order.amountCents,
        currency: order.currency,
      });
    if (!paid) return checkoutError(origin, order.invitationId);
    const marked = await markOrderPaid(order.id, token);
    if (marked) await unlockInvitation(marked.invitationId, marked.plan);
    return NextResponse.redirect(`${origin}/checkout/success?session_id=${token}`);
  } catch (error) {
    console.error("PayPal capture failed", error);
    return checkoutError(origin, order.invitationId);
  }
}
