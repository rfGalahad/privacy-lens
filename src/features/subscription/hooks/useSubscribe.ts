import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { getSession } from "@/lib/supabase/auth";
import { createPiaCheckout, type PiaBilling } from "@/lib/supabase/subscriptions";

export function useSubscribe() {

  const [pending, setPending] = useState<{ plan: string; billing: PiaBilling } | null>(null);
  const toast = useToast();

  const subscribe = async (planName: string, billing: PiaBilling) => {
    setPending({ plan: planName, billing });
    try {
      if (!(await getSession())) {
        toast.info("Please sign in to subscribe.");
        setPending(null);
        return;
      }
      const { url } = await createPiaCheckout(planName.toLowerCase(), billing, "/subscribe");
      window.location.assign(url); // stays pending while redirecting
    } catch (err) {
      toast.info(err instanceof Error ? err.message : "Could not start checkout. Please try again.");
      setPending(null);
    }
  };

  return { subscribe, pending };
}