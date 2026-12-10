"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { saveEtsyAppKeys } from "@/lib/etsy";

export type SetupState = { error?: string };

export async function saveEtsyAppAction(_state: SetupState, formData: FormData): Promise<SetupState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in on this page first." };

  const keystring = String(formData.get("keystring") ?? "").trim();
  const secret = String(formData.get("secret") ?? "").trim();
  if (keystring.length < 8 || secret.length < 6) {
    return { error: "Paste both the keystring and the shared secret from your Etsy app." };
  }

  const saved = await saveEtsyAppKeys(keystring, secret);
  if (!saved) {
    return {
      error: "The database isn't ready for the shop connection yet. In Supabase, open SQL Editor, paste this, run it, then try again.",
    };
  }

  redirect("/access/etsy/start");
}
