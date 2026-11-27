import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/features/auth";
import { AUTH_ROUTES, roleHome, type UserRole } from "@/features/auth/roles";

export function RequireRole({ role }: { role: UserRole }) {
  const { user } = useAuth();

  if (!user?.activeRole) return <Navigate to={AUTH_ROUTES.noRole} replace />;
  if (user.activeRole !== role) {
    return <Navigate to={roleHome(user.activeRole)} replace />;
  }
  return <Outlet />;
}