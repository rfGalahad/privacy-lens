import { useCallback, useState } from "react";
import type { UserRow } from "@/lib/supabase/users";


export const useUserDetailsPanel = () => {

  const [user, setUser] = useState<UserRow | null>(null);
  const [open, setOpen] = useState(false);

  const view = useCallback((u: UserRow) => {
    setUser(u);
    setOpen(true);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  return { user, open, view, close };
};