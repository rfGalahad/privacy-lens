import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/components/ui/Toast';
import { AnalysisError, saveAndAnalyze } from '@/lib/supabase/pia';

import type { PIAFormValues } from '../schema/piaFormSchema';


export const useSubmitPia = (opts?: { onSaved?: (piaId: string) => void }) => {
  const toast = useToast();

  return useMutation({
    mutationFn: ({ values, id }: { values: PIAFormValues; id?: string }) =>
      saveAndAnalyze(values, id, opts?.onSaved),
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