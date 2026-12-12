import { useMutation } from '@tanstack/react-query';
import { addUser } from '@/lib/supabase/users';
import { useInvalidateUsers } from './useInvalidateUsers';

export const useAddUser = (onSuccess?: () => void) => {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: addUser,
    onSuccess: async () => {
      await invalidate();
      onSuccess?.();
    },
  });
};