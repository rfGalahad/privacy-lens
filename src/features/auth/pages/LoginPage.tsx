import { Navigate, useLocation } from "react-router-dom";

import LoadingPage from "@/components/feedback/LoadingPage";
import { useAuth } from "../hooks/useAuth";

import ImagePanel from "../components/ImagePanel";
import ThemeToggle from "../components/ThemeToggle";
import LoginForm from "../components/LoginForm";
import { useTheme } from "@/provider/theme/useTheme";
import { AUTH_ROUTES, ROLE_CONFIG, roleHome } from "../roles";
import { checkoutPath, resolvePlan } from "../plans";

export const LoginPage = () => {
  
  const location = useLocation();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) return <LoadingPage />;

  if (isAuthenticated && user) {
    const from = (location.state as { from?: Location } | null)?.from?.pathname;
    const role = user.activeRole;

    const plan = resolvePlan(null);
    if (plan && role && ROLE_CONFIG[role].requiresSubscription) {
      return <Navigate to={checkoutPath(plan)} replace />;
    }

    const home = role ? roleHome(role) : AUTH_ROUTES.noRole;
    const canReturn = role && from?.startsWith(ROLE_CONFIG[role].basePath);

    return <Navigate to={canReturn ? from! : home} replace />;
  }

  return (
    <main className="grid grid-cols-2 min-h-screen max-[900px]:grid-cols-1">
      <ImagePanel />
      <LoginForm />
      <ThemeToggle theme={resolvedTheme} onToggle={toggleTheme} />
    </main>
  );
};

export default LoginPage;