import { PLAN_ORDER } from "@/features/subscription/constants/plans";
import type { PlanName } from "@/lib/supabase/users";

const KEY = "selectedPlan";
const isPlan = (v: string | null): v is PlanName => PLAN_ORDER.includes(v as PlanName);

/** Reads the plan from the URL, falling back to the one saved earlier in this tab. */
export const resolvePlan = (fromUrl: string | null): PlanName | null => {
  if (isPlan(fromUrl)) {
    sessionStorage.setItem(KEY, fromUrl);
    return fromUrl;
  }
  const saved = sessionStorage.getItem(KEY);
  return isPlan(saved) ? saved : null;
};

// Your existing SubscribePage.
export const checkoutPath = (plan: PlanName) => `/subscribe?plan=${plan}`;

// Call after a successful payment.
export const clearPlan = () => sessionStorage.removeItem(KEY);