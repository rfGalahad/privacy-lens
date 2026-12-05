import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  invitePrivacyLensUser,
  privacyLensUsersQuery,
  availableSubscribersQuery,
} from '@/lib/supabase/users';

export const useInviteUser = (onSuccess?: () => void) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: invitePrivacyLensUser,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: privacyLensUsersQuery.queryKey }),
        qc.invalidateQueries({ queryKey: availableSubscribersQuery.queryKey }),
      ]);
      onSuccess?.();
    },
  });
};