import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectEtsyShop, etsyKey } from "@/lib/etsy";

function originFrom(request: Request) {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  return new URL(request.url).origin;
}

export async function GET(request: Request) {
  if (!(await etsyKey())) return new Response("Not found", { status: 404 });
  const url = new URL(request.url);
  const code = url.searchParams.get("code") ?? "";
  const state = url.searchParams.get("state") ?? "";
  const store = await cookies();
  const expected = store.get("etsy_oauth_state")?.value ?? "";
  const verifier = store.get("etsy_oauth_verifier")?.value ?? "";
  if (!code || !verifier || !state || state !== expected) {
    return new Response("The Etsy connection expired. Start it again.", { status: 400 });
  }
  try {
    await connectEtsyShop(code, verifier, originFrom(request));
  } catch {
    return new Response("Etsy didn't finish connecting the shop. Start the connection again.", { status: 502 });
  }
  const response = NextResponse.redirect(new URL("/access/etsy/connected", originFrom(request)));
  response.cookies.set("etsy_oauth_state", "", { path: "/access/etsy", maxAge: 0 });
  response.cookies.set("etsy_oauth_verifier", "", { path: "/access/etsy", maxAge: 0 });
  return response;
}
