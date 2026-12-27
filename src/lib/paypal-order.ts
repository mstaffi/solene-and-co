/** PayPal amounts are decimal strings. Our orders store cents. */

export function paypalValue(cents: number): string | null {
  if (!Number.isInteger(cents) || cents < 50) return null;
  return (cents / 100).toFixed(2);
}

export function paypalAmountMatches(
  cents: number,
  currency: string,
  value: string | undefined,
  currencyCode: string | undefined,
): boolean {
  const expected = paypalValue(cents);
  if (!expected || !value || !currencyCode) return false;
  return expected === value && currency.toUpperCase() === currencyCode.toUpperCase();
}

export type PaypalCapture = {
  status?: string;
  amount?: { currency_code?: string; value?: string };
};

export type PaypalOrder = {
  id?: string;
  status?: string;
  purchase_units?: Array<{
    custom_id?: string;
    reference_id?: string;
    amount?: { currency_code?: string; value?: string };
    payments?: { captures?: PaypalCapture[] };
  }>;
};

export function paypalOrderIsPaid(
  order: PaypalOrder,
  expected: { orderId: string; amountCents: number; currency: string },
): boolean {
  if (order.status !== "COMPLETED") return false;
  const unit = order.purchase_units?.[0];
  const linked = unit?.custom_id || unit?.reference_id;
  if (linked !== expected.orderId) return false;
  const capture = unit?.payments?.captures?.find((item) => item.status === "COMPLETED");
  const amount = capture?.amount ?? unit?.amount;
  return paypalAmountMatches(expected.amountCents, expected.currency, amount?.value, amount?.currency_code);
}
