"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { claimEtsyPurchase } from "@/lib/etsy-claim";

export type ClaimState = { error?: string; order?: string };

export async function claimEtsyAction(_state: ClaimState, formData: FormData): Promise<ClaimState> {
  const user = await getCurrentUser();
  const order = String(formData.get("order") ?? "");
  if (!user) redirect("/access");

  const result = await claimEtsyPurchase({ userId: user.id, orderNumber: order });
  if ("error" in result) return { error: result.error, order };
  redirect(`/create?invitation=${result.invitationId}&template=${result.templateId}`);
}
