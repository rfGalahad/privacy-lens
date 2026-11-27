import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { Dispatch } from "react";

import { persistActiveRole } from "@/lib/supabase/auth";
import { roleHome, type UserRole } from "@/features/auth/roles";
import type { AuthAction, User } from "../types";

export function useSwitchRole(user: User | null, dispatch: Dispatch<AuthAction>) {
  const navigate = useNavigate();

  return useCallback(
    (role: UserRole) => {
      if (!user) {
        console.warn("Cannot switch role: no authenticated user.");
        return;
      }
      if (!user.roles.includes(role)) {
        console.warn(`Cannot switch to role "${role}": user does not hold it.`);
        return;
      }

      persistActiveRole(user.id, role);
      dispatch({ type: "SWITCH_ROLE", payload: { activeRole: role } });
      navigate(roleHome(role));
    },
    [user, dispatch, navigate]
  );
}