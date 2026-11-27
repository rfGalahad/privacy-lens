import { useCallback } from "react";
import { useAuth } from "@/features/auth";
import { ROLE_CONFIG } from "@/features/auth/roles";

export function useRolePath() {
  const { user } = useAuth();
  const base = user?.activeRole ? ROLE_CONFIG[user.activeRole].basePath : "";
  return useCallback(
    (path: string) => `${base}/${path.replace(/^\//, "")}`,
    [base]
  );
}