import { useAuth } from "@/features/auth";
import { fetchSubscription } from "@/lib/supabase/subscriptions";
import { useQuery } from "@tanstack/react-query";


export function useSubscription({ enabled = true }: { enabled?: boolean } = {}) {
  
  const { user } = useAuth();
  const subscriberId = user?.subscriberId;

  const query = useQuery({
    queryKey: ["subscription", subscriberId],
    queryFn: () => fetchSubscription(subscriberId!),
    enabled: enabled && !!subscriberId,
    staleTime: 5 * 60_000,
  });

  const subscription = query.data ?? null;
  // Cancelled still has access until the period ends
  const hasAccess =
    subscription?.status === "active" || subscription?.status === "cancelled";

  return {
    subscription,
    isActive: hasAccess,
    isExpired: subscription?.status === "expired",
    plan: subscription?.plan ?? null,
    hasFeature: (feature: string) =>
      hasAccess && !!subscription?.features.includes(feature),
    loading: query.isLoading,
    error: query.error,
  };
}