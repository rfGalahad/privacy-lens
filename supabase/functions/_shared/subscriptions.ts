import { supabaseAdmin } from "./supabaseAdmin.ts";

export async function hasActiveSubscription(subscriberId: string, serviceId: string) {
  const { data, error } = await supabaseAdmin
    .from("subscriptions")
    .select("subscription_id")
    .eq("subscriber_id", subscriberId)
    .eq("service_id", serviceId)
    .is("cancelled_at", null)
    .gt("expires_at", new Date().toISOString())
    .limit(1);
  if (error) throw error;
  return data.length > 0;
}

// Stays inactive (no started_at) until the webhook confirms payment
export async function createPendingSubscription(
  subscription: { subscriber_id: string; service_id: string; plan_id: string },
) {
  const { data, error } = await supabaseAdmin
    .from("subscriptions")
    .insert(subscription)
    .select("subscription_id")
    .single();
  if (error) throw error;
  return data;
}

export async function deleteSubscription(subscriptionId: string) {
  const { error } = await supabaseAdmin
    .from("subscriptions")
    .delete()
    .eq("subscription_id", subscriptionId);
  if (error) throw error;
}