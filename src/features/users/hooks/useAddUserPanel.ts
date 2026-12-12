import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";

import type { AddUserFormValues } from "../components/panels/AddUserPanel/AddUserContent";
import { useAddUser } from "./useAddUser";
import { useInviteUser } from "./useInviteUser";


export const useAddUserPanel = () => {

  const toast = useToast();

  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  const handleAdded = useCallback(() => {
    toast.success('User added successfully.');
    setOpen(false);
  }, [toast]);

  const handleInvited = useCallback(() => {
    toast.success('Invitation sent successfully.');
    setOpen(false);
  }, [toast]);

  const existing = useAddUser(handleAdded);
  const invite = useInviteUser(handleInvited);

  const isPending = existing.isPending || invite.isPending;
  const error = existing.error ?? invite.error;

  useEffect(() => {
    if (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add user');
    }
  }, [error]); // eslint-disable-line react-hooks/exhaustive-deps

  const openPanel = () => {
    existing.reset();
    invite.reset();
    setOpen(true);
  };

  const submit = (v: AddUserFormValues) => {
    const jobTitle = v.jobTitle.trim() || undefined;
    if (v.mode === 'existing') {
      existing.mutate({ subscriberId: v.subscriberId, jobTitle, planId: v.planId || undefined });
    } else {
      invite.mutate({
        firstName: v.firstName.trim(),
        lastName: v.lastName.trim(),
        email: v.email.trim(),
        jobTitle,
        planId: v.planId,
      });
    }
  };

  return { open, isPending, openPanel, close, submit };
};