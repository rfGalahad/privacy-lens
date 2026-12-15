import { supabase } from "./client";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type PiaBilling = "monthly" | "annual";
export type SubscriptionPlan = "basic" | "professional" | "enterprise";
export type SubscriptionStatus = "active" | "expired" | "cancelled" | "pending";

export interface Subscription {
  subscriptionId: string;
  plan: SubscriptionPlan | null;   
  planName: string;                
  status: SubscriptionStatus;
  expiresAt: string | null;
  features: string[];
}

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

export const SERVICE_NAME = "pdg_pia";

export const PLAN_FEATURES: Record<SubscriptionPlan, string[]> = {
  basic:        ["pia.create", "pia.list"],
  professional: ["pia.create", "pia.list", "reports", "risk-register"],
  enterprise:   ["pia.create", "pia.list", "reports", "risk-register", "vendors", "integrations"],
};

//-----------------------------------------------------------
// HELPERS
//-----------------------------------------------------------

export function toPlanKey(planName: string): SubscriptionPlan | null {
  const key = planName.trim().toLowerCase();
  return key in PLAN_FEATURES ? (key as SubscriptionPlan) : null;
}

function deriveStatus(row: {
  started_at: string | null;
  expires_at: string | null;
  cancelled_at?: string | null;
}): SubscriptionStatus {
  const now = Date.now();
  if (row.started_at && new Date(row.started_at).getTime() > now) return "pending";
  if (row.expires_at && new Date(row.expires_at).getTime() <= now) return "expired";
  if (row.cancelled_at) return "cancelled";
  return "active";
}

//-----------------------------------------------------------
// FUNCTIONS
//-----------------------------------------------------------

export async function createPiaCheckout(
  plan: string,
  billing: PiaBilling,
): Promise<{ url: string }> {
  const { data, error } = await supabase.functions.invoke("create-pia-checkout", {
    body: { plan, billing, returnTo: window.location.href }
  });

  if (error) {
    const body = await error.context?.json?.().catch(() => null);
    throw new Error(body?.error ?? "Could not start checkout. Please try again.");
  }

  return data;
}

export async function fetchSubscription(subscriberId: string): Promise<Subscription | null> {
  const { data, error } = await supabase
    .from("subscriptions")
    .select(`
      subscription_id, started_at, expires_at, cancelled_at,
      plans!inner ( plan_name ),
      services!inner ( service_name )
    `)
    .eq("subscriber_id", subscriberId)
    .eq("services.service_name", SERVICE_NAME)
    .order("expires_at", { ascending: false, nullsFirst: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const plan = Array.isArray(data.plans) ? data.plans[0] : data.plans;
  const planName = plan?.plan_name ?? "";
  const planKey = toPlanKey(planName);
  const status = deriveStatus(data);

  return {
    subscriptionId: data.subscription_id,
    plan: planKey,
    planName,
    status,
    expiresAt: data.expires_at,
    features: planKey ? PLAN_FEATURES[planKey] : [],
  };
}

export async function cancelSubscription(subscriptionId: string): Promise<void> {
  const { error } = await supabase.rpc("cancel_subscription", {
    p_subscription_id: subscriptionId,
  });
  if (error) throw error;
}

export async function resumeSubscription(subscriptionId: string): Promise<void> {
  const { error } = await supabase.rpc("resume_subscription", {
    p_subscription_id: subscriptionId,
  });
  if (error) throw error;
}