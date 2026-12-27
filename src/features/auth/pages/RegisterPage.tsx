import { Navigate, useSearchParams } from "react-router-dom";

import LoadingPage from "@/components/feedback/LoadingPage";
import { useTheme } from "@/provider/theme/useTheme";

import ImagePanel from "../components/ImagePanel";
import ThemeToggle from "../components/ThemeToggle";
import RegisterForm from "../components/RegisterForm";
import { useAuth } from "../hooks/useAuth";
import { AUTH_ROUTES, roleHome } from "../roles";
import { checkoutPath, resolvePlan } from "../plans";

export const RegisterPage = () => {
  const [params] = useSearchParams();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { isAuthenticated, isLoading, user } = useAuth();
  const plan = resolvePlan(params.get("plan"));

  if (isLoading) return <LoadingPage />;

  if (isAuthenticated && user) {
    const home = user.activeRole ? roleHome(user.activeRole) : AUTH_ROUTES.noRole;
    return <Navigate to={plan ? checkoutPath(plan) : home} replace />;
  }

  return (
    <main className="grid grid-cols-2 min-h-screen max-[900px]:grid-cols-1">
      <ImagePanel />
      <RegisterForm plan={plan} />
      <ThemeToggle theme={resolvedTheme} onToggle={toggleTheme} />
    </main>
  );
};

export default RegisterPage;