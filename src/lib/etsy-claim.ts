import "server-only";

import { createOrder, findOrder, saveInvitation, unlockInvitation } from "./invitations";
import { db } from "./db";
import { etsyCents, parseEtsyOrderNumber, productForListings, receiptIsOpenable } from "./etsy-order";
import { etsyProducts, fetchEtsyReceipt } from "./etsy";
import { getTemplate } from "./templates";

const SETUP =
  "Etsy orders can't be opened yet. Message Solène Digital Studio on Etsy with your order number and we'll open it.";

export async function claimEtsyPurchase(input: { userId: string; orderNumber: string }): Promise<
  { invitationId: string; templateId: string } | { error: string }
> {
  const receiptId = parseEtsyOrderNumber(input.orderNumber);
  if (!receiptId) {
    return { error: "Enter the order number from your Etsy receipt email. It looks like 1234567890." };
  }

  const products = await etsyProducts();
  if (products.length === 0) return { error: SETUP };

  const receipt = await fetchEtsyReceipt(receiptId);
  if (receipt === "unready") return { error: SETUP };
  if (receipt === "down") return { error: "We couldn't reach Etsy just now. Wait a moment and try again." };
  if (receipt === "missing") {
    return { error: "We couldn't find a paid order with that number. Check the receipt email and try again." };
  }
  if (!receiptIsOpenable(receipt)) {
    return { error: "That order was canceled or refunded, so the invitation can't be opened." };
  }

  const listingIds = (receipt.transactions ?? []).map((transaction) => transaction.listing_id).filter((id) => id != null);
  const product = productForListings(listingIds, products);
  const template = product ? getTemplate(product.templateId) : null;
  if (!product || !template) {
    return { error: "That order isn't for this invitation. Use the order number from the Coquette Ribbon receipt." };
  }

  const sessionId = `etsy:${receiptId}`;
  const existing = await findOrder({ stripeSessionId: sessionId });
  if (existing) {
    if (existing.userId === input.userId) {
      return { invitationId: existing.invitationId, templateId: product.templateId };
    }
    return { error: "That order is already open on another account. Sign in with the account you used first." };
  }

  const invitation = await saveInvitation({
    ownerId: input.userId,
    templateId: template.id,
    content: structuredClone(template.sample),
  });
  if (!invitation) return { error: "We couldn't create the invitation. Try again." };

  await unlockInvitation(invitation.id, product.plan);

  const currency = (receipt.grandtotal?.currency_code ?? "cad").toLowerCase();
  try {
    await createOrder({
      userId: input.userId,
      invitationId: invitation.id,
      plan: product.plan,
      amountCents: etsyCents(receipt.grandtotal),
      currency,
      provider: "etsy",
      stripeSessionId: sessionId,
      etsyReceiptId: receiptId,
      status: "paid",
      paidAt: new Date().toISOString(),
    });
  } catch (error) {
    await db().from("invitations").delete().eq("id", invitation.id).eq("profile_id", input.userId);
    const code = (error as { code?: string }).code;
    if (code === "23505") {
      const claimed = await findOrder({ stripeSessionId: sessionId });
      if (claimed?.userId === input.userId) {
        return { invitationId: claimed.invitationId, templateId: product.templateId };
      }
      return { error: "That order is already open on another account. Sign in with the account you used first." };
    }
    throw error;
  }

  return { invitationId: invitation.id, templateId: template.id };
}
