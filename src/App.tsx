import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, Navigate } from "react-router-dom";

import { LoginPage, SetupAccountPage, AuthProvider, RequireAuth } from "@/features/auth";
import { SubscribePage, RequireSubscription } from "@/features/subscription";
import { QuickStartPIAPage, ReviewQueuePage } from "@/features/automatedPIA";

import { ToastProvider } from "@/components/ui/Toast";
import { ThemeProvider } from "@/provider/theme/ThemeProvider";
import DashboardLayout from "@/components/layout/DashboardLayout";
import EmptyPage from "@/components/feedback/EmptyPage";
import { PIAManagementPage } from "./features/automatedPIA/pages/PIAManagementPage";
import { SubmissionReviewPage } from "./features/automatedPIA/pages/SubmissionReviewPage";
import { MyPIAsPage } from "./features/automatedPIA/pages/MyPIAsPage";
import { PIADetailPage } from "./features/automatedPIA/components/details/PIADetailPage";
import { SettingsPage } from "./features/settings/pages/SettingsPage";
import { applyMotion, readMotion } from "./provider/motion/motion";
import { AdminDashboardPage, AnalystDashboardPage, ReviewerDashboardPage } from "./features/dashboard";
import { ActivityLogPage, MyActivityPage } from "./features/activityLog";
import { UserManagementPage } from "./features/users";
import { RequireRole } from "./features/auth/RequireRole";


const analystRoutes = (
  <>
    <Route path="dashboard" element={<AnalystDashboardPage />} />
    <Route path="my-pias" element={<MyPIAsPage />} />
    <Route path="pias/new" element={<QuickStartPIAPage />} />
    <Route path="pias/:id" element={<PIADetailPage />} />
    <Route path="compliance" element={<EmptyPage />} />
    <Route path="risk-register" element={<EmptyPage />} />
    <Route path="reports" element={<EmptyPage />} />
    <Route path="vendors" element={<EmptyPage />} />
    <Route path="my-activity" element={<MyActivityPage />} />
    <Route path="settings" element={<SettingsPage />} />
  </>
);

const adminRoutes = (
  <>
    <Route path="dashboard" element={<AdminDashboardPage />} />
    <Route path="review-queue" element={<ReviewQueuePage />} />
    <Route path="pia-management" element={<PIAManagementPage />} />
    <Route path="pia/:id" element={<SubmissionReviewPage />} />
    <Route path="users-roles" element={<UserManagementPage />} />
    <Route path="config" element={<EmptyPage />} />
    <Route path="tenants" element={<EmptyPage />} />
    <Route path="integrations" element={<EmptyPage />} />
    <Route path="activity-log" element={<ActivityLogPage />} />
    <Route path="system-health" element={<EmptyPage />} />
    <Route path="settings" element={<SettingsPage />} />
  </>
);

const reviewerRoutes = (
  <>
    <Route path="dashboard" element={<ReviewerDashboardPage />} />
    <Route path="review-queue" element={<ReviewQueuePage />} />
    <Route path="pia/:id" element={<SubmissionReviewPage />} />
    <Route path="my-activity" element={<MyActivityPage />} />
    <Route path="settings" element={<SettingsPage />} />
  </>
);

const queryClient = new QueryClient();
applyMotion(readMotion());

export default function App() {
  return (
    <ToastProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemeProvider>
            <Routes>
              {/* PUBLIC */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/setup-account" element={<SetupAccountPage />} />
              <Route path="/auth/error" element={<SubscribePage />} /> {/* still needs fixing */}

              {/* AUTHENTICATED */}
              <Route element={<RequireAuth />}>
                <Route path="/subscribe" element={<SubscribePage />} />

                <Route element={<RequireRole role="admin" />}>
                  <Route path="/admin" element={<DashboardLayout />}>
                    {adminRoutes}
                  </Route>
                </Route>

                <Route element={<RequireRole role="reviewer" />}>
                  <Route path="/reviewer" element={<DashboardLayout />}>
                    {reviewerRoutes}
                  </Route>
                </Route>

                <Route element={<RequireRole role="analyst" />}>
                  <Route element={<RequireSubscription />}>
                    <Route path="/analyst" element={<DashboardLayout />}>
                      {analystRoutes}
                    </Route>
                  </Route>
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </ThemeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ToastProvider>
  );
}