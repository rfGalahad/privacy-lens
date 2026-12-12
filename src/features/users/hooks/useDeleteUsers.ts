import { useCallback, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteUsers, type UserRow } from '@/lib/supabase/users';
import { useToast } from '@/components/ui/Toast';

import { usersQuery } from '../api/queries';


export function useDeleteUsers() {

  const queryClient = useQueryClient();
  const toast = useToast();

  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [pendingIds, setPendingIds] = useState<number[]>([]);
  const [singleTarget, setSingleTarget] = useState<UserRow | null>(null);
  const [open, setOpen] = useState(false);

  const { mutate, isPending } = useMutation({
    mutationFn: (userIds: number[]) => deleteUsers(userIds),
    onSuccess: (_data, userIds) => {
      setSelected((prev) => {
        const next = new Set(prev);
        userIds.forEach((id) => next.delete(String(id)));
        return next;
      });
      setOpen(false);
    },
    onError: (err) => {
      toast.error(err.message || "Couldn't delete. Please try again.");
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: usersQuery.queryKey }),
  });

  // ACTIONS
  const requestDelete = useCallback((user: UserRow) => {
    setPendingIds([Number(user.userId)]);
    setSingleTarget(user);
    setOpen(true);
  }, []);

  const requestDeleteSelected = useCallback(() => {
    if (selected.size === 0) return;
    setPendingIds([...selected].map(Number));
    setSingleTarget(null);
    setOpen(true);
  }, [selected]);

  const closeDialog = useCallback(() => setOpen(false), []);

  const confirmDelete = useCallback(() => {
    if (pendingIds.length === 0) return;
    mutate(pendingIds);
  }, [mutate, pendingIds]);

  return {
    selected,
    setSelected,
    isDeleting: isPending,
    requestDelete,
    requestDeleteSelected,
    dialog: {
      open,
      count: pendingIds.length,
      target: singleTarget,
      onClose: closeDialog,
      onConfirm: confirmDelete,
    },
  };
}