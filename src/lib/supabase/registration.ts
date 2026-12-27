import { supabase } from "@/lib/supabase/client";
import type { User as SupabaseUser } from "@supabase/supabase-js";

/** Creates the subscriber rows for a signed-in user who accepted the terms at sign-up. */
export async function completeRegistration(user: SupabaseUser): Promise<boolean> {
  const meta = user.user_metadata ?? {};
  if (meta.service !== "pdg_pia" || meta.terms_accepted !== true) return false;

  const { error } = await supabase.rpc("register_pdg_pia_user", {
    p_first_name: meta.given_name,
    p_last_name: meta.family_name,
    p_accept_terms: true,
  });
  if (error) throw error;
  return true;
}

type SignUpInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  redirectTo: string;
};

export async function signUpWithPassword(input: SignUpInput): Promise<"ready" | "confirm"> {
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      emailRedirectTo: input.redirectTo,
      data: {
        service: "pdg_pia",
        given_name: input.firstName.trim(),
        family_name: input.lastName.trim(),
        terms_accepted: true,
      },
    },
  });
  if (error) throw error;

  // An empty identities list means the email is already registered.
  if (data.user && data.user.identities?.length === 0) {
    throw new Error("This email already has an account. Sign in instead.");
  }

  // No session means the email has to be confirmed first.
  if (!data.session) return "confirm";

  await completeRegistration(data.session.user);
  return "ready";
}