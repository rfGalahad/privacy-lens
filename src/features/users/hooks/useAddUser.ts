import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addPrivacyLensUser, privacyLensUsersQuery, availableSubscribersQuery } from '@/lib/supabase/users';

export const useAddUser = (onSuccess?: () => void) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: addPrivacyLensUser,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: privacyLensUsersQuery.queryKey }),
        qc.invalidateQueries({ queryKey: availableSubscribersQuery.queryKey }),
      ]);
      onSuccess?.();
    },
  });
};