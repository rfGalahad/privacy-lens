import { supabaseAdmin } from './supabaseAdmin.ts';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export interface NewSubscriber {
  authUserId: string;
  firstName: string;
  lastName: string;
  email: string;
}

//-----------------------------------------------------------
// QUERIES
//-----------------------------------------------------------

export async function createSubscriber(input: NewSubscriber): Promise<string> {
  const { data, error } = await supabaseAdmin
    .from('subscribers')
    .insert({
      auth_user_id: input.authUserId,
      first_name: input.firstName,
      last_name: input.lastName,
      email: input.email,
    })
    .select('subscriber_id')
    .single();
  if (error) throw error;
  return data.subscriber_id;
}

export async function getSubscriberByAuthId(authUserId: string) {
  const { data, error } = await supabaseAdmin
    .from("subscribers")
    .select("subscriber_id, first_name, last_name, email")
    .eq("auth_user_id", authUserId)
    .maybeSingle();
  if (error) throw error;
  return data;
}