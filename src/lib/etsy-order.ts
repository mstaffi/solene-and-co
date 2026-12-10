import type { Plan } from "./types";

export type EtsyProduct = {
  listingId: string;
  templateId: string;
  plan: Plan;
};

const PLANS = new Set<Plan>(["essential", "signature", "bespoke"]);

/** Digits from an Etsy receipt, ignoring a leading # and spaces. */
export function parseEtsyOrderNumber(input: string): string | null {
  const digits = input.trim().replace(/^#/, "").replace(/\s+/g, "");
  if (!/^\d{6,20}$/.test(digits)) return null;
  return digits;
}

/** `listingId:templateId:plan` entries, separated by commas. */
export function parseEtsyListings(value: string | undefined): EtsyProduct[] {
  if (!value?.trim()) return [];
  const products: EtsyProduct[] = [];
  for (const part of value.split(",")) {
    const [listingId, templateId, plan] = part.trim().split(":").map((item) => item.trim());
    if (!listingId || !/^\d+$/.test(listingId) || !templateId || !PLANS.has(plan as Plan)) continue;
    products.push({ listingId, templateId, plan: plan as Plan });
  }
  return products;
}

export function productForListings(listingIds: Array<number | string>, products: EtsyProduct[]): EtsyProduct | null {
  const ids = new Set(listingIds.map((id) => String(id)));
  return products.find((product) => ids.has(product.listingId)) ?? null;
}

export function receiptIsOpenable(receipt: { is_paid?: boolean; status?: string }): boolean {
  if (!receipt.is_paid) return false;
  const status = (receipt.status ?? "").toLowerCase();
  return status !== "canceled" && status !== "fully refunded";
}

/** Etsy money objects are amount/divisor. Returns cents. */
export function etsyCents(price: { amount?: number; divisor?: number } | null | undefined): number {
  if (!price || typeof price.amount !== "number" || !Number.isFinite(price.amount)) return 0;
  const divisor = price.divisor && price.divisor > 0 ? price.divisor : 100;
  return Math.max(0, Math.round((price.amount / divisor) * 100));
}
