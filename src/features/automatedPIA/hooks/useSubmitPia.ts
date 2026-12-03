import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/features/auth';
import { AnalysisError, saveAndAnalyze } from '@/lib/supabase/pia';
import { logActivity } from '@/lib/supabase/activityLog';

import type { PIAFormValues } from '../schema/piaFormSchema';


export const useSubmitPia = (opts?: { onSaved?: (piaId: string) => void }) => {

  const toast = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ values, id }: { values: PIAFormValues; id?: string }) => {
      
      let piaId = id;

      const result = await saveAndAnalyze(values, id, (savedId) => {
        piaId = savedId;
        opts?.onSaved?.(savedId);
      });

      if (user && piaId) {
        await logActivity({
          type: 'submitted',
          actorId: user.id,
          actorName: user.name ?? user.email ?? 'Unknown user', 
          targetType: 'pia_project',
          targetId: piaId,
          targetLabel: values.projectName ?? 'Untitled assessment', 
          subjectUserId: user.id, 
          description: id ? 'Resubmitted for review' : 'Submitted for review',
        });
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activityLog'] });
    },
    onError: (error) => {
      console.error(error.message);
      const busy = error instanceof AnalysisError && error.code === 'ai_busy';
      toast.error(
        busy
          ? 'The AI service is busy. Please try again in a moment.'
          : 'Failed to analyze. Please try again.',
        { title: busy ? 'Service busy' : 'Analyze Error' },
      );
    },
  });
};