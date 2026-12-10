"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { saveEtsyListing } from "@/lib/etsy";

export type ListingState = { error?: string };

export async function saveEtsyListingAction(_state: ListingState, formData: FormData): Promise<ListingState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in first." };

  const raw = String(formData.get("listing") ?? "").trim();
  const fromUrl = raw.match(/listing\/(\d+)/)?.[1];
  const listingId = fromUrl ?? raw.replace(/\D/g, "");
  const saved = await saveEtsyListing(listingId);
  if (!saved) return { error: "Paste the listing number, or the full listing URL from Etsy." };

  redirect("/access/etsy/connected");
}
