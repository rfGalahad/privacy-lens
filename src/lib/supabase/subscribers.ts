import { supabase } from "./client";

export function getSubscriberByAuthId(authUserId: string) {
  return supabase
    .from("subscribers")
    .select(`
      subscriber_id, 
      pdg_pia_users(user_id), 
      first_name, 
      middle_name, 
      last_name, 
      suffix`
    )
    .eq("auth_user_id", authUserId)
    .maybeSingle();
}

export async function fetchAvailableSubscribers() {
  const { data, error } = await supabase
    .from('subscribers')
    .select(`
      subscriber_id, 
      first_name, 
      last_name, 
      email, 
      pdg_pia_users!left(user_id)`
    )
    .is('pdg_pia_users', null)
    .order('last_name');

  if (error) throw error;
  return data;
}