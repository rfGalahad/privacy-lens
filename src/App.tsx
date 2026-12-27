import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, Navigate } from "react-router-dom";

import { 
  LoginPage, 
  SetupAccountPage, 
  AuthProvider, 
  RequireAuth,
  RequireRole, 
  RegisterPage,
  CheckEmailPage
} from "@/features/auth";
import { 
  AdminDashboardPage, 
  AnalystDashboardPage, 
  ReviewerDashboardPage 
} from "@/features/dashboard";
import { 
  QuickStartPIAPage, 
  ReviewQueuePage, 
  PIAManagementPage, 
  SubmissionReviewPage,
  MyPIAsPage,
  PIADetailsPage,
  VerifyCertificatePage
} from "@/features/automatedPIA";
import { SubscribePage, RequireSubscription, PaymentResultPage } from "@/features/subscription";
import { ActivityLogPage, MyActivityPage } from "@/features/activityLog";
import { SettingsPage } from "@/features/settings/";
import { UserManagementPage } from "@/features/users";

import { ToastProvider } from "@/components/ui/Toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import EmptyPage from "@/components/feedback/EmptyPage";
import { ErrorPage } from "./components/feedback";

import { ThemeProvider } from "@/provider/theme/ThemeProvider";
import { applyMotion, readMotion } from "@/provider/motion/motion";
import { PrivacyPage, TermsPage } from "./features/legal";


const analystRoutes = (
  <>
    <Route path="dashboard" element={<AnalystDashboardPage />} />
    <Route path="my-pias" element={<MyPIAsPage />} />
    <Route path="pias/new" element={<QuickStartPIAPage />} />
    <Route path="pias/:id" element={<PIADetailsPage />} />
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
    <Route path="integrations" element={<ErrorPage />} />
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
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/check-email" element={<CheckEmailPage />} />
              <Route path="/setup-account" element={<SetupAccountPage />} />
              <Route path="/auth/error" element={<ErrorPage />} />
              <Route path="/verify/:certificateNumber" element={<VerifyCertificatePage />} />

              {/* AUTHENTICATED */}
              <Route element={<RequireAuth />}>
                <Route path="/subscribe" element={<SubscribePage />} />
                <Route path="/success/privacy-impact-assessment" element={<PaymentResultPage status="success" />} />
                <Route path="/cancelled/privacy-impact-assessment" element={<PaymentResultPage status="cancelled" />} />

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