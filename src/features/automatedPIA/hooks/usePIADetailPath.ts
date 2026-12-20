import { useCallback } from 'react';
import { useAuth, useRolePath } from '@/features/auth';

export function usePIADetailPath() {
  const { user } = useAuth();
  const rolePath = useRolePath();
  const role = user?.activeRole;

  return useCallback(
    (id: string) => rolePath(role === 'analyst' ? `pias/${id}` : `pia/${id}`),
    [rolePath, role]
  );
}