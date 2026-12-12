import { useCallback, useState } from 'react';
import { useAuth } from '@/features/auth';
import type { PIAListRow } from '@/lib/supabase/pia';

//-----------------------------------------------------------
// HOOK
//-----------------------------------------------------------

export const useAssignReviewerDialog = () => {
  const { user } = useAuth();
  const isAdmin = user?.activeRole === 'admin';

  const [target, setTarget] = useState<PIAListRow | null>(null);
  const [open, setOpen] = useState(false);

  const openFor = useCallback((pia: PIAListRow) => {
    setTarget(pia);
    setOpen(true);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  return {
    target,
    open,
    close,
    onAssign: isAdmin ? openFor : undefined,
  };
};