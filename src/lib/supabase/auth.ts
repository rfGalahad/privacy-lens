import { supabase } from "@/lib/supabase/client";
import type { AuthChangeEvent, User as SupabaseUser } from "@supabase/supabase-js";

import type { User } from "@/features/auth/types";
import { getFullName } from "@/utils/string";
import { isUserRole, ROLE_CONFIG, type UserRole } from "@/features/auth/roles";

type ResolvedRoles = {
  roles: UserRole[];
  name: string | undefined;
  jobTitle: string;
  subscriberId: string;
  privacyLensUserId: string;
};

function roleFallbackName(roles: UserRole[]): string {
  const top = [...roles].sort(
    (a, b) => ROLE_CONFIG[a].priority - ROLE_CONFIG[b].priority
  )[0];
  return top ? ROLE_CONFIG[top].label : "User";
}

type NameMetadata = {
  full_name?: unknown;
  name?: unknown;
  given_name?: unknown;
  family_name?: unknown;
};

const str = (v: unknown): string | undefined =>
  typeof v === "string" && v.trim() ? v.trim() : undefined;

function pickName(
  resolvedName: string | undefined,
  metadata: NameMetadata,
  roles: UserRole[]
): string {
  const joined = [str(metadata.given_name), str(metadata.family_name)]
    .filter(Boolean)
    .join(" ");

  return (
    str(resolvedName) ||
    str(metadata.full_name) ||
    str(metadata.name) ||
    joined ||
    roleFallbackName(roles)
  );
};


export function mapSupabaseUser(
  supabaseUser: SupabaseUser,
  resolved: ResolvedRoles,
  activeRole: UserRole | null
): User {
  
  const metadata = supabaseUser.user_metadata ?? {};

  return {
    id: supabaseUser.id,
    email: supabaseUser.email ?? metadata.email ?? "",
    roles: resolved.roles,
    activeRole,
    name: pickName(resolved.name, metadata, resolved.roles),
    jobTitle: resolved.jobTitle,
    subscriberId: resolved.subscriberId,
    privacyLensUserId: resolved.privacyLensUserId,
  };
}

export function onAuthStateChange(
  callback: (event: AuthChangeEvent, session: Awaited<ReturnType<typeof supabase.auth.getSession>>["data"]["session"]) => void
) {
  return supabase.auth.onAuthStateChange(callback);
}

export function isEmailLinkEvent(event: AuthChangeEvent): boolean {
  return event === "SIGNED_IN" || event === "PASSWORD_RECOVERY";
}

export async function resolveUserRoles(authUserId: string): Promise<ResolvedRoles> {
  const [staffRes, tenantRes] = await Promise.all([
    supabase.from("admins")
      .select("role")
      .eq("id", authUserId),               // no maybeSingle: expect 0..n rows
    supabase.from("subscribers")
      .select(`
        subscriber_id, first_name, middle_name, last_name, suffix, email,
        privacy_lens_users (
          user_id, job_title,
          privacy_lens_user_roles ( role )
        )
      `)
      .eq("auth_user_id", authUserId)
      .maybeSingle(),
  ]);

  if (staffRes.error) throw staffRes.error;
  if (tenantRes.error) throw tenantRes.error;

  const sub = tenantRes.data;
  const pl = Array.isArray(sub?.privacy_lens_users)
    ? sub?.privacy_lens_users[0]
    : sub?.privacy_lens_users;

  const found = [
    ...(staffRes.data ?? []).map((r) => r.role),
    ...(pl?.privacy_lens_user_roles ?? []).map((r) => r.role),
  ].filter(isUserRole);

  return {
    roles: [...new Set(found)],
    name: sub ? getFullName(sub) ?? undefined : undefined,
    jobTitle: pl?.job_title ?? undefined,
    subscriberId: sub?.subscriber_id,
    privacyLensUserId: pl?.user_id,
  };
}

const roleKey = (userId: string) => `activeRole:${userId}`;

export function resolveActiveRole(userId: string, roles: UserRole[]): UserRole | null {
  const stored = localStorage.getItem(roleKey(userId));
  if (isUserRole(stored) && roles.includes(stored)) return stored;
  return [...roles].sort((a, b) => ROLE_CONFIG[a].priority - ROLE_CONFIG[b].priority)[0] ?? null;
}

export const persistActiveRole = (userId: string, role: UserRole) =>
  localStorage.setItem(roleKey(userId), role);

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function signInWithPassword(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signOut() {
  const { data } = await supabase.auth.getUser();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  if (data.user) localStorage.removeItem(roleKey(data.user.id));
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error("No user found");

  const resolved = await resolveUserRoles(data.user.id);
  const activeRole = resolveActiveRole(data.user.id, resolved.roles);
  return mapSupabaseUser(data.user, resolved, activeRole);
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}