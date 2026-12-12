import { queryOptions } from '@tanstack/react-query';
import { fetchPlans } from '@/lib/supabase/plans';

export const subscriptionKeys = {
  all: ['subscriptions'] as const,
  plans: () => [...subscriptionKeys.all, 'plans'] as const,
};

export const plansQuery = () =>
  queryOptions({
    queryKey: subscriptionKeys.plans(),
    queryFn: fetchPlans,
  });