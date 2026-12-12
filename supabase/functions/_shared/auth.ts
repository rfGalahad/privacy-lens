import type { User } from "@supabase/supabase-js";
import { supabaseAdmin } from "./supabaseAdmin.ts";


export async function getUser(req: Request): Promise<User | null> {
  const header = req.headers.get("Authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  return error ? null : data.user;
}

/** Returns the user for a JWT, or null if the token is invalid. */
export async function getUserFromToken(token: string) {
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

/** Invites a user by email and returns the new auth user id. Throws on failure. */
export async function inviteAuthUser(email: string): Promise<string> {
  const { data, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(email);
  if (error) throw error;
  return data.user.id;
}

/**
 * For test accounts, use instead:
 *   supabaseAdmin.auth.admin.createUser({ email, password: '…', email_confirm: true })
 */

/** Deletes an auth user (used for rollback). */
export async function deleteAuthUser(userId: string): Promise<void> {
  const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (error) console.error('rollback: failed to delete auth user', userId, error);
}