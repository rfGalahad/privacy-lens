import { useCallback, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  deletePrivacyLensUsers,
  privacyLensUsersQuery,
  type PrivacyLensUserRow,
} from '@/lib/supabase/users';
import { useToast } from '@/components/ui/Toast';

/**
 * Everything about deleting users, so the page stays presentational:
 * - row selection (only used for bulk delete)
 * - confirm dialog state, shared by single and bulk delete
 * - the delete mutation, error toast + list refresh
 */
export function useDeleteUsers() {
  const queryClient = useQueryClient();
  const toast = useToast();

  // BULK SELECTION (keys are String(userId), as in the table's getRowKey)
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  // CONFIRM DIALOG
  // `pendingIds` / `singleTarget` are kept after closing so the text
  // doesn't change mid fade-out.
  const [pendingIds, setPendingIds] = useState<number[]>([]);
  // Only set for a single (row) delete, so the dialog can name the user.
  const [singleTarget, setSingleTarget] = useState<PrivacyLensUserRow | null>(null);
  const [open, setOpen] = useState(false);

  // MUTATION (shared by single + bulk)
  const { mutate, isPending } = useMutation({
    mutationFn: (userIds: number[]) => deletePrivacyLensUsers(userIds),
    onSuccess: (_data, userIds) => {
      // Drop deleted users from the selection so no stale keys remain.
      setSelected((prev) => {
        const next = new Set(prev);
        userIds.forEach((id) => next.delete(String(id)));
        return next;
      });
      setOpen(false);
    },
    // The dialog stays open on failure so the user can retry or cancel.
    onError: (err) => {
      toast.error(err.message || "Couldn't delete. Please try again.");
    },
    // Runs on success AND failure: a bulk delete can partly succeed, so the
    // list should always be refreshed. Returned so `isPending` stays true
    // until the refetch finishes.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: privacyLensUsersQuery.queryKey }),
  });

  // ACTIONS
  // Row delete button -> confirm dialog for one user.
  const requestDelete = useCallback((user: PrivacyLensUserRow) => {
    // Row ids are strings; the DB column (and delete function) use numbers.
    setPendingIds([Number(user.userId)]);
    setSingleTarget(user);
    setOpen(true);
  }, []);

  // Toolbar delete button -> confirm dialog for the current selection.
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
    /** Props for the confirm dialog. */
    dialog: {
      open,
      /** How many users will be deleted. */
      count: pendingIds.length,
      /** The user being deleted, for a single delete; null for bulk. */
      target: singleTarget,
      onClose: closeDialog,
      onConfirm: confirmDelete,
    },
  };
}