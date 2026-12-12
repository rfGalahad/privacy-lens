import { useMutation  } from '@tanstack/react-query';
import { inviteUser } from '@/lib/supabase/users';
import { useInvalidateUsers } from './useInvalidateUsers';

export const useInviteUser = (onSuccess?: () => void) => {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: inviteUser,
    onSuccess: async () => {
      await invalidate();
      onSuccess?.();
    },
  });
};