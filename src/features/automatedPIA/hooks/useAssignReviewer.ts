import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/features/auth';
import { assignPIAReviewer, listReviewers } from '@/lib/supabase/pia';
import { logActivity } from '@/lib/supabase/activityLog';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

interface Options {
  open: boolean;
  piaId: string;
  piaTitle?: string;
  ownerId?: string | null; // project owner, so it shows in their feed
  currentReviewerId?: string | null;
  onClose: () => void;
}

//-----------------------------------------------------------
// HOOK
//-----------------------------------------------------------

export function useAssignReviewer({
  open,
  piaId,
  piaTitle,
  ownerId,
  currentReviewerId,
  onClose,
}: Options) {

  const toast = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // null = the user hasn't chosen yet, so fall back to the current assignee
  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked ?? currentReviewerId ?? '';

  const reviewersQuery = useQuery({
    queryKey: ['reviewers'],
    queryFn: listReviewers,
    enabled: open,
    staleTime: 5 * 60_000,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const result = await assignPIAReviewer(piaId, selected);

      // logActivity never throws, so a logging failure can't turn a
      // successful assignment into an error toast.
      if (user) {
        const reviewer = reviewersQuery.data?.find((r) => r.id === selected);
        const reviewerName = reviewer?.name ?? 'a reviewer'; // adjust to your reviewer shape

        await logActivity({
          type: 'in_review',
          actorId: user.id,
          actorName: user.name ?? user.email ?? 'Unknown user', // adjust to your auth user shape
          targetType: 'pia_project',
          targetId: piaId,
          targetLabel: piaTitle ?? 'Untitled assessment',
          subjectUserId: ownerId ?? null,
          description: currentReviewerId
            ? `Reassigned to ${reviewerName}`
            : `Assigned to ${reviewerName}`,
        });
      }

      return result;
    },
    onSuccess: () => {
      toast.success('Reviewer assigned');
      queryClient.invalidateQueries({ queryKey: ['pia', piaId] });
      queryClient.invalidateQueries({ queryKey: ['review-queue'] });
      queryClient.invalidateQueries({ queryKey: ['activityLog'] });
      setPicked(null);
      onClose();
    },
    onError: (err) => {
      console.error(err);
      toast.error('Couldn’t assign reviewer. The PIA may already be finalized.');
    },
  });

  const close = () => {
    if (mutation.isPending) return;
    setPicked(null);
    onClose();
  };

  return {
    reviewers: reviewersQuery.data ?? [],
    isLoading: reviewersQuery.isLoading,
    isError: reviewersQuery.isError,
    selected,
    select: setPicked,
    isPending: mutation.isPending,
    canSubmit: !!selected && selected !== currentReviewerId && !mutation.isPending,
    submit: () => mutation.mutate(),
    close,
  };
}