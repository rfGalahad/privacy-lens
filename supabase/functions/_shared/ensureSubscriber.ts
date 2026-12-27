import type { User } from "@supabase/supabase-js";
import { supabaseAdmin } from "./supabaseAdmin.ts";
import { getSubscriberByAuthId } from "./subscribers.ts";

export async function ensureSubscriber(user: User) {
  const existing = await getSubscriberByAuthId(user.id);
  if (existing) return existing;

  const meta = user.user_metadata ?? {};
  const [first = "", ...rest] = String(meta.full_name ?? meta.name ?? "").trim().split(/\s+/);

  const { error } = await supabaseAdmin.from("subscribers").upsert(
    {
      auth_user_id: user.id,
      email: user.email,
      first_name: meta.given_name ?? first,
      last_name: meta.family_name ?? rest.join(" "),
      terms_accepted_at: meta.terms_accepted === true ? user.created_at : null,
    },
    { onConflict: "auth_user_id", ignoreDuplicates: true }, // safe on double clicks
  );
  if (error) throw error;

  const created = await getSubscriberByAuthId(user.id);
  if (!created) throw new Error("Could not create subscriber");
  return created;
}