import { useMutation } from "@tanstack/react-query";
import { Link, Navigate, useLocation } from "react-router-dom";

import { Button } from "@/components/ui";
import BrandLogo from "@/components/common/BrandLogo";
import { supabase } from "@/lib/supabase/client";

type State = { email?: string; redirectTo?: string } | null;

export const CheckEmailPage = () => {
  const state = useLocation().state as State;

  const resend = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: state!.email!,
        options: { emailRedirectTo: state?.redirectTo },
      });
      if (error) throw error;
    },
  });

  // Opened directly, without signing up first.
  if (!state?.email) return <Navigate to="/register" replace />;

  return (
    <main className="min-h-screen flex items-center justify-center bg-surface px-6">
      <div className="w-full max-w-250 flex flex-col items-center gap-4">
        <BrandLogo />
        <h1 className="mt-6 text-2xl font-bold text-text-primary">Check your email</h1>
        <p className="text-text-secondary">
          We sent a confirmation link to <strong className="break-all">{state.email}</strong>.
          Open it to finish creating your account.
        </p>
        <p className="text-sm text-text-muted">Not there? Check your spam folder or send it again.</p>

        <Button
          type="button"
          label="Resend email"
          loading={resend.isPending}
          onClick={() => resend.mutate()}
        />
        {resend.isSuccess && <p role="status" className="text-sm text-text-secondary">Email sent.</p>}
        {resend.isError && <p role="alert" className="text-sm text-red-500">{resend.error.message}</p>}

        <Link to="/login" className="text-sm text-accent hover:underline">Back to sign in</Link>
      </div>
    </main>
  );
};

export default CheckEmailPage;