import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth';
import { cancelSubscription, resumeSubscription } from '@/lib/supabase/subscriptions';

export type SubscriptionNotice = { type: 'success' | 'error'; text: string };

const errorText = (e: unknown, fallback: string) =>
  e instanceof Error ? e.message : fallback;

export function useSubscriptionActions() {
  
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<SubscriptionNotice | null>(null);

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['subscription', user?.subscriberId] });

  const cancelMutation = useMutation({
    mutationFn: (subscriptionId: string) => cancelSubscription(subscriptionId),
    onMutate: () => setNotice(null),
    onSuccess: async () => {
      await refresh();
      setNotice({ type: 'success', text: 'Your subscription has been cancelled.' });
    },
    onError: (e) =>
      setNotice({ type: 'error', text: errorText(e, 'Could not cancel your subscription.') }),
  });

  const resumeMutation = useMutation({
    mutationFn: (subscriptionId: string) => resumeSubscription(subscriptionId),
    onMutate: () => setNotice(null),
    onSuccess: async () => {
      await refresh();
      setNotice({ type: 'success', text: 'Your subscription has been resumed.' });
    },
    onError: (e) =>
      setNotice({ type: 'error', text: errorText(e, 'Could not resume your subscription.') }),
  });

  return {
    cancel: cancelMutation.mutateAsync,
    resume: resumeMutation.mutateAsync,
    isCancelling: cancelMutation.isPending,
    isResuming: resumeMutation.isPending,
    busy: cancelMutation.isPending || resumeMutation.isPending,
    notice,
    clearNotice: () => setNotice(null),
  };
}