import "server-only";

import { createHash, randomBytes } from "crypto";
import { db } from "./db";
import { parseEtsyListings, type EtsyProduct } from "./etsy-order";

const API = "https://api.etsy.com/v3";

type EtsyAuthRow = {
  shop_id: string | null;
  refresh_token: string | null;
  access_token: string | null;
  access_expires_at: string | null;
  keystring: string | null;
  shared_secret: string | null;
  listings: string | null;
};

type TokenResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
};

export type EtsyReceipt = {
  receipt_id: number;
  is_paid?: boolean;
  status?: string;
  grandtotal?: { amount?: number; divisor?: number; currency_code?: string };
  transactions?: Array<{ listing_id?: number }>;
};

let memoryToken: { access: string; expiresAt: number } | null = null;

export function etsyRedirectUri(origin: string) {
  return `${origin.replace(/\/$/, "")}/access/etsy/callback`;
}

async function etsyCredentials(): Promise<{ keystring: string; secret: string } | null> {
  const envKey = process.env.ETSY_KEYSTRING?.trim();
  const envSecret = process.env.ETSY_SHARED_SECRET?.trim();
  if (envKey && envSecret) return { keystring: envKey, secret: envSecret };
  const row = await readAuth();
  const key = row?.keystring?.trim();
  const secret = row?.shared_secret?.trim();
  if (!key || !secret) return null;
  return { keystring: key, secret };
}

export async function etsyKey(): Promise<string | null> {
  const creds = await etsyCredentials();
  if (!creds) return null;
  return `${creds.keystring}:${creds.secret}`;
}

export async function etsyProducts(): Promise<EtsyProduct[]> {
  const fromEnv = parseEtsyListings(process.env.ETSY_LISTINGS);
  if (fromEnv.length > 0) return fromEnv;
  const row = await readAuth();
  return parseEtsyListings(row?.listings ?? undefined);
}

export async function etsyStorageReady() {
  try {
    const result = await db().from("etsy_auth").select("keystring").limit(1);
    return !result.error;
  } catch {
    return false;
  }
}

export async function etsyStatus() {
  const [creds, products, row] = await Promise.all([etsyCredentials(), etsyProducts(), readAuth()]);
  return {
    hasKeys: Boolean(creds),
    connected: Boolean(row?.refresh_token && row.shop_id),
    products,
  };
}

export async function saveEtsyAppKeys(keystring: string, secret: string) {
  try {
    const saved = await db()
      .from("etsy_auth")
      .upsert(
        {
          id: 1,
          keystring,
          shared_secret: secret,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      )
      .select("id")
      .maybeSingle();
    return !saved.error;
  } catch {
    return false;
  }
}

export async function saveEtsyListing(listingId: string) {
  if (!/^\d{5,20}$/.test(listingId)) return false;
  try {
    const saved = await db()
      .from("etsy_auth")
      .update({
        listings: `${listingId}:royal-coquette:signature`,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1)
      .select("id")
      .maybeSingle();
    return !saved.error && Boolean(saved.data);
  } catch {
    return false;
  }
}

export async function etsyConnectUrl(origin: string, verifier: string, state: string) {
  const creds = await etsyCredentials();
  if (!creds) return null;
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const url = new URL("https://www.etsy.com/oauth/connect");
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", creds.keystring);
  url.searchParams.set("redirect_uri", etsyRedirectUri(origin));
  url.searchParams.set("scope", "listings_r transactions_r shops_r");
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  return url.toString();
}

export function newOauthPair() {
  return {
    state: randomBytes(16).toString("hex"),
    verifier: randomBytes(32).toString("base64url"),
  };
}

async function readAuth(): Promise<EtsyAuthRow | null> {
  try {
    const result = await db().from("etsy_auth").select("*").eq("id", 1).maybeSingle<EtsyAuthRow>();
    if (result.error) return null;
    return result.data;
  } catch {
    return null;
  }
}

async function writeAuth(row: {
  shop_id: string;
  refresh_token: string;
  access_token: string | null;
  expiresAt: number;
}) {
  memoryToken = { access: row.access_token ?? "", expiresAt: row.expiresAt };
  const saved = await db()
    .from("etsy_auth")
    .upsert({
      id: 1,
      shop_id: row.shop_id,
      refresh_token: row.refresh_token,
      access_token: row.access_token,
      access_expires_at: new Date(row.expiresAt).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select("shop_id")
    .maybeSingle();
  return !saved.error;
}

async function tokenRequest(body: URLSearchParams): Promise<TokenResponse> {
  const creds = await etsyCredentials();
  if (!creds) throw new Error("Etsy is not configured.");
  body.set("client_id", creds.keystring);
  const response = await fetch(`${API}/public/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Etsy did not accept the shop connection.");
  const json = (await response.json()) as TokenResponse;
  if (!json.access_token || !json.refresh_token) throw new Error("Etsy did not return a shop token.");
  return json;
}

async function shopIdFor(accessToken: string): Promise<string> {
  const userId = accessToken.split(".")[0];
  if (!/^\d+$/.test(userId)) throw new Error("Etsy did not identify the shop.");
  const apiKey = await etsyKey();
  if (!apiKey) throw new Error("Etsy is not configured.");
  const response = await fetch(`${API}/application/users/${userId}/shops`, {
    headers: { "x-api-key": apiKey, Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Etsy did not return the shop.");
  const json = (await response.json()) as { shop_id?: number; results?: Array<{ shop_id?: number }> };
  const id = json.shop_id ?? json.results?.[0]?.shop_id;
  if (!id) throw new Error("Etsy did not return the shop.");
  return String(id);
}

export async function connectEtsyShop(code: string, verifier: string, origin: string) {
  const token = await tokenRequest(
    new URLSearchParams({
      grant_type: "authorization_code",
      redirect_uri: etsyRedirectUri(origin),
      code,
      code_verifier: verifier,
    }),
  );
  const shopId = await shopIdFor(token.access_token);
  const expiresAt = Date.now() + token.expires_in * 1000;
  const saved = await writeAuth({
    shop_id: shopId,
    refresh_token: token.refresh_token,
    access_token: token.access_token,
    expiresAt,
  });
  if (!saved) throw new Error("The shop connection could not be saved.");
  await rememberCoquetteListing(token.access_token, shopId);
}

async function rememberCoquetteListing(token: string, shopId: string) {
  const apiKey = await etsyKey();
  if (!apiKey) return;
  try {
    const response = await fetch(`${API}/application/shops/${shopId}/listings?state=active&limit=100`, {
      headers: { "x-api-key": apiKey, Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return;
    const json = (await response.json()) as { results?: Array<{ listing_id?: number; title?: string }> };
    const match = (json.results ?? []).find((listing) => /coquette/i.test(listing.title ?? ""));
    if (!match?.listing_id) return;
    await db()
      .from("etsy_auth")
      .update({
        listings: `${match.listing_id}:royal-coquette:signature`,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
  } catch {
    // The listing number can be saved from the connected page.
  }
}

async function accessToken(): Promise<{ token: string; shopId: string } | null> {
  const apiKey = await etsyKey();
  if (!apiKey) return null;
  const stored = await readAuth();
  const shopId = stored?.shop_id;
  if (!shopId) return null;
  if (memoryToken && memoryToken.expiresAt > Date.now() + 60_000) {
    return { token: memoryToken.access, shopId };
  }
  if (stored.access_token && stored.access_expires_at && new Date(stored.access_expires_at).getTime() > Date.now() + 60_000) {
    memoryToken = { access: stored.access_token, expiresAt: new Date(stored.access_expires_at).getTime() };
    return { token: stored.access_token, shopId };
  }
  if (!stored.refresh_token) return null;
  const refreshed = await tokenRequest(
    new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: stored.refresh_token,
    }),
  );
  const expiresAt = Date.now() + refreshed.expires_in * 1000;
  await writeAuth({
    shop_id: shopId,
    refresh_token: refreshed.refresh_token,
    access_token: refreshed.access_token,
    expiresAt,
  });
  return { token: refreshed.access_token, shopId };
}

export async function etsyReady() {
  if (!(await etsyKey()) || (await etsyProducts()).length === 0) return false;
  const stored = await readAuth();
  return Boolean(stored?.refresh_token && stored.shop_id);
}

export async function fetchEtsyReceipt(receiptId: string): Promise<EtsyReceipt | "missing" | "unready" | "down"> {
  const apiKey = await etsyKey();
  const auth = await accessToken();
  if (!apiKey || !auth) return "unready";
  let response: Response;
  try {
    response = await fetch(`${API}/application/shops/${auth.shopId}/receipts/${receiptId}`, {
      headers: { "x-api-key": apiKey, Authorization: `Bearer ${auth.token}`, Accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    return "down";
  }
  if (response.status === 404) return "missing";
  if (!response.ok) return "down";
  return (await response.json()) as EtsyReceipt;
}
