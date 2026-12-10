import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { cookies } from "next/headers";
import { check, db, required } from "./db";
import type { PublicUser, User } from "./types";

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: string,
  keylen: number,
) => Promise<Buffer>;

export const SESSION_COOKIE = "solene_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

type ProfileRow = {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  salt: string;
  created_at: string;
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function toUser(row: ProfileRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    passwordHash: row.password_hash,
    salt: row.salt,
    createdAt: row.created_at,
  };
}

export async function findUserByEmail(email: string) {
  const row = check(
    await db().from("profiles").select("*").eq("email", email).maybeSingle<ProfileRow>(),
  );
  return row ? toUser(row) : null;
}

export async function createUser(name: string, email: string, password: string): Promise<PublicUser> {
  const salt = randomBytes(16).toString("hex");
  const passwordHash = (await scrypt(password, salt, 64)).toString("hex");
  const row = required(
    await db()
      .from("profiles")
      .insert({ email, name, salt, password_hash: passwordHash })
      .select("id, email, name")
      .single<PublicUser>(),
  );
  return row;
}

export async function findUserById(id: string) {
  const row = check(await db().from("profiles").select("*").eq("id", id).maybeSingle<ProfileRow>());
  return row ? toUser(row) : null;
}

export async function updateProfile(id: string, values: { name: string; email: string }) {
  check(await db().from("profiles").update(values).eq("id", id));
}

/** Replaces the password and signs out every other device. */
export async function changePassword(id: string, password: string) {
  const salt = randomBytes(16).toString("hex");
  const passwordHash = (await scrypt(password, salt, 64)).toString("hex");
  check(await db().from("profiles").update({ salt, password_hash: passwordHash }).eq("id", id));
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  let query = db().from("sessions").delete().eq("profile_id", id);
  if (token) query = query.neq("token_hash", hashToken(token));
  check(await query);
}

export async function verifyPassword(user: User, password: string) {
  const expected = Buffer.from(user.passwordHash, "hex");
  const actual = await scrypt(password, user.salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  await db().from("sessions").delete().eq("profile_id", userId).lt("expires_at", new Date().toISOString());
  check(
    await db()
      .from("sessions")
      .insert({
        token_hash: hashToken(token),
        profile_id: userId,
        expires_at: new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString(),
      }),
  );

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await db().from("sessions").delete().eq("token_hash", hashToken(token));
  }
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = check(
    await db()
      .from("sessions")
      .select("expires_at, profiles(id, email, name)")
      .eq("token_hash", hashToken(token))
      .maybeSingle<{ expires_at: string; profiles: PublicUser | null }>(),
  );
  if (!session || new Date(session.expires_at).getTime() < Date.now()) return null;
  return session.profiles;
}

export function safeNext(value: FormDataEntryValue | string | null | undefined, fallback = "/dashboard") {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
