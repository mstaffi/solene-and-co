import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { etsyConnectUrl, newOauthPair } from "@/lib/etsy";

function originFrom(request: Request) {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  return new URL(request.url).origin;
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Not found", { status: 404 });
  const pair = newOauthPair();
  const url = await etsyConnectUrl(originFrom(request), pair.verifier, pair.state);
  if (!url) return new Response("Not found", { status: 404 });
  const response = NextResponse.redirect(url);
  const secure = process.env.NODE_ENV === "production";
  response.cookies.set("etsy_oauth_state", pair.state, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/access/etsy",
    maxAge: 600,
  });
  response.cookies.set("etsy_oauth_verifier", pair.verifier, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/access/etsy",
    maxAge: 600,
  });
  return response;
}
