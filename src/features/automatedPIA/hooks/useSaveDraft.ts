import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/Toast";
import { saveDraft } from "@/lib/supabase/pia";
import type { PIAFormValues } from "../schema/piaFormSchema";


export const useSaveDraft = (opts?: { onSaved?: (piaId: string) => void }) => {

  const toast = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ values, id }: { values: PIAFormValues; id?: string }) =>
      saveDraft(values, id),
    onSuccess: (id) => {
      opts?.onSaved?.(id);
      queryClient.invalidateQueries({ queryKey: ['pias'] }); // match your list key
      toast.success('Draft saved');
    },
    onError: () => toast.error('Failed to save draft. Please try again.'),
  });
};