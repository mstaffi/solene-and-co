"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  changePassword,
  createUser,
  endSession,
  findUserByEmail,
  findUserById,
  getCurrentUser,
  safeNext,
  startSession,
  updateProfile,
  verifyPassword,
} from "@/lib/auth";

export type AuthState = { error?: string; email?: string; name?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signUpAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 160);
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!name) return { error: "Please tell us your name.", email, name };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address.", email, name };
  if (password.length < 8) return { error: "Choose a password of at least 8 characters.", email, name };
  if (await findUserByEmail(email)) {
    return { error: "An account already exists for this email. Please sign in.", email, name };
  }

  const user = await createUser(name, email, password);
  await startSession(user.id);
  redirect(next);
}

export async function signInAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  const user = await findUserByEmail(email);
  if (!user || !(await verifyPassword(user, password))) {
    return { error: "That email and password do not match.", email };
  }
  await startSession(user.id);
  redirect(next);
}

export async function signOutAction() {
  await endSession();
  redirect("/");
}

export type SettingsState = { error?: string; ok?: string };

export async function updateProfileAction(_state: SettingsState, formData: FormData): Promise<SettingsState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 160);
  if (!name) return { error: "Please enter your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  if (email !== user.email && (await findUserByEmail(email))) {
    return { error: "Another account already uses that email." };
  }
  await updateProfile(user.id, { name, email });
  revalidatePath("/dashboard", "layout");
  return { ok: "Your details were saved." };
}

export async function changePasswordAction(_state: SettingsState, formData: FormData): Promise<SettingsState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("password") ?? "");
  const full = await findUserById(user.id);
  if (!full || !(await verifyPassword(full, current))) return { error: "Your current password is incorrect." };
  if (next.length < 8) return { error: "Choose a new password of at least 8 characters." };
  await changePassword(user.id, next);
  return { ok: "Password changed. Other devices have been signed out." };
}
