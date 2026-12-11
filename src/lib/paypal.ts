import "server-only";

import { paypalValue, type PaypalOrder } from "./paypal-order";

const LIVE = "https://api-m.paypal.com";
const SANDBOX = "https://api-m.sandbox.paypal.com";

export function paypalEnabled() {
  return Boolean(process.env.PAYPAL_CLIENT_ID?.trim() && process.env.PAYPAL_CLIENT_SECRET?.trim());
}

function baseUrl() {
  return process.env.PAYPAL_ENV === "sandbox" ? SANDBOX : LIVE;
}

let memoryToken: { access: string; expiresAt: number } | null = null;

async function accessToken() {
  if (memoryToken && memoryToken.expiresAt > Date.now() + 60_000) return memoryToken.access;
  const id = process.env.PAYPAL_CLIENT_ID?.trim() ?? "";
  const secret = process.env.PAYPAL_CLIENT_SECRET?.trim() ?? "";
  if (!id || !secret) throw new Error("PayPal is not configured.");
  const response = await fetch(`${baseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!response.ok) throw new Error("PayPal did not accept the app credentials.");
  const json = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!json.access_token) throw new Error("PayPal did not return a token.");
  memoryToken = { access: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 300) * 1000 };
  return json.access_token;
}

async function paypalRequest(path: string, method: "GET" | "POST", body?: unknown) {
  const token = await accessToken();
  const response = await fetch(`${baseUrl()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const json = (await response.json().catch(() => ({}))) as PaypalOrder & {
    details?: Array<{ issue?: string }>;
    links?: Array<{ href?: string; rel?: string }>;
  };
  return { ok: response.ok, status: response.status, json };
}

export async function createPaypalOrder(params: {
  orderId: string;
  amountCents: number;
  currency: string;
  description: string;
  returnUrl: string;
  cancelUrl: string;
}) {
  const value = paypalValue(params.amountCents);
  if (!value) throw new Error("PayPal amount is not valid.");
  const created = await paypalRequest("/v2/checkout/orders", "POST", {
    intent: "CAPTURE",
    purchase_units: [
      {
        reference_id: params.orderId,
        custom_id: params.orderId,
        description: params.description.slice(0, 127),
        amount: { currency_code: params.currency.toUpperCase(), value },
      },
    ],
    payment_source: {
      paypal: {
        payment_method_preference: "IMMEDIATE_PAYMENT_REQUIRED",
        experience_context: {
          brand_name: "Solène Digital Studio",
          locale: "en-CA",
          shipping_preference: "NO_SHIPPING",
          user_action: "PAY_NOW",
          return_url: params.returnUrl,
          cancel_url: params.cancelUrl,
        },
      },
    },
  });
  if (!created.ok || !created.json.id) throw new Error("PayPal did not open checkout.");
  const approve = created.json.links?.find((link) => link.rel === "payer-action" || link.rel === "approve");
  if (!approve?.href) throw new Error("PayPal did not return a checkout link.");
  return { id: created.json.id, approveUrl: approve.href };
}

async function readPaypalOrder(paypalOrderId: string) {
  const loaded = await paypalRequest(`/v2/checkout/orders/${paypalOrderId}`, "GET");
  if (!loaded.ok) return null;
  return loaded.json;
}

/** Captures an approved PayPal checkout. A second call returns the completed order. */
export async function capturePaypalOrder(paypalOrderId: string): Promise<PaypalOrder | null> {
  const captured = await paypalRequest(`/v2/checkout/orders/${paypalOrderId}/capture`, "POST", {});
  if (captured.ok) return captured.json;
  const already = captured.json.details?.some((detail) => detail.issue === "ORDER_ALREADY_CAPTURED");
  if (already || captured.status === 422) return readPaypalOrder(paypalOrderId);
  return null;
}
