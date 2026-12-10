import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const MEDIA_BUCKET = "media";

let client: SupabaseClient | null = null;

export function db() {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY must be set.");
  }
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

type Result<T> = { data: T | null; error: { message: string } | null };

export function check<T>(result: Result<T>) {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

export function required<T>(result: Result<T>): T {
  const data = check(result);
  if (data === null) throw new Error("Expected a database result.");
  return data;
}
