import { Navigate, Outlet } from "react-router-dom";
import { ErrorPage, LoadingPage } from "@/components/feedback";
import { useAuth } from "@/features/auth";
import { AUTH_ROUTES, ROLE_CONFIG } from "@/features/auth/roles";
import { useSubscription } from "./hooks/useSubscription";


export function RequireSubscription() {
  const { user, isLoading } = useAuth();

  const role = user?.activeRole;
  const needsSub = !!role && ROLE_CONFIG[role].requiresSubscription;

  const { isActive, loading, error } = useSubscription({ enabled: needsSub });

  if (isLoading || (needsSub && loading)) return <LoadingPage />;
  if (!user) return <Navigate to="/login" replace />;
  if (!role) return <Navigate to={AUTH_ROUTES.noRole} replace />;
  if (needsSub && error) return <ErrorPage title="Couldn't verify your subscription" />;
  if (needsSub && !isActive) return <Navigate to="/subscribe" replace />;

  return <Outlet />;
}