import { supabase } from "@/lib/supabase/client";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type Profile = {
  subscriberId: string | number;
  firstName: string;
  middleName: string;
  lastName: string;
  suffix: string;
  contactNumber: string;
  jobTitle: string;
};

export type ProfileInput = Omit<Profile, "subscriberId">;

//-----------------------------------------------------------
// FUNCTIONS
//-----------------------------------------------------------

const nullable = (v: string) => {
  const t = v.trim();
  return t === "" ? null : t;
};

export async function getProfile(authUserId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("subscribers")
    .select(
      `subscriber_id, 
       first_name, 
       middle_name, 
       last_name, 
       suffix, 
       contact_number, 
       privacy_lens_users(job_title)`
    )
    .eq("auth_user_id", authUserId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  // Embedded relation is an object if subscriber_id is unique, otherwise an array
  const lens = Array.isArray(data.privacy_lens_users)
    ? data.privacy_lens_users[0]
    : data.privacy_lens_users;

  return {
    subscriberId: data.subscriber_id,
    firstName: data.first_name ?? "",
    middleName: data.middle_name ?? "",
    lastName: data.last_name ?? "",
    suffix: data.suffix ?? "",
    contactNumber: data.contact_number ?? "",
    jobTitle: lens?.job_title ?? "",
  };
}

export async function updateProfile(
  subscriberId: Profile["subscriberId"],
  input: ProfileInput
): Promise<void> {
  // 1. subscribers
  const { error: subError } = await supabase
    .from("subscribers")
    .update({
      first_name: input.firstName.trim(),
      middle_name: nullable(input.middleName),
      last_name: input.lastName.trim(),
      suffix: nullable(input.suffix),
      contact_number: nullable(input.contactNumber),
    })
    .eq("subscriber_id", subscriberId);

  if (subError) throw subError;

  // 2. privacy_lens_users: update, and insert if the row doesn't exist yet
  const jobTitle = nullable(input.jobTitle);

  const { data: updated, error: lensError } = await supabase
    .from("privacy_lens_users")
    .update({ job_title: jobTitle })
    .eq("subscriber_id", subscriberId)
    .select("user_id");

  if (lensError) throw lensError;

  if (!updated || updated.length === 0) {
    const { error: insertError } = await supabase
      .from("privacy_lens_users")
      .insert({ subscriber_id: subscriberId, job_title: jobTitle });
    if (insertError) throw insertError;
  }
}