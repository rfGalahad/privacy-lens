import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/ui/Toast';
import { completeReview } from '@/lib/supabase/pia';
import { logActivity } from '@/lib/supabase/activityLog';
import { useAuth } from '@/features/auth';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type FinalizeTarget = {
  id:      string;
  title:   string;
  ownerId: string | null; 
};

//-----------------------------------------------------------
// HOOK
//-----------------------------------------------------------

export function useFinalizeReview(pia: FinalizeTarget) {

  const { user } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: async (input: Parameters<typeof completeReview>[0]) => {
      const result = await completeReview(input);

      if (user) {
        await logActivity({
          type: 'review_completed',
          actorId: user.id,
          actorName: user.name ?? user.email ?? 'Unknown user',
          targetType: 'pia_project',
          targetId: pia.id,
          targetLabel: pia.title,
          subjectUserId: pia.ownerId,
          description: `Review completed (${input.finalLevel} risk)`,
        });
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pia', pia.id] });
      queryClient.invalidateQueries({ queryKey: ['review-queue'] });
    },
    onError: (err) => {
      console.error(err);
      toast.error('Couldn’t finalize the review. Please try again.');
    },
  });
}