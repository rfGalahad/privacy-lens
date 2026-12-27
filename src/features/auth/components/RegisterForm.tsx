import { Button, GoogleButton } from "@/components/ui";
import BrandLogo from "@/components/common/BrandLogo";
import { getPlan } from "@/features/subscription/constants/plans";

import { useGoogleAuth } from "../hooks/useGoogleAuth";
import { useRegister } from "../hooks/useRegister";
import type { PlanName } from "@/lib/supabase/users";

const required = (label: string) => ({
  onChange: ({ value }: { value: string }) =>
    value.trim() ? undefined : `${label} is required`,
});

const RegisterForm = ({ plan }: { plan: PlanName | null }) => {
  
  const { handleGoogleSignIn, isLoading: googleLoading } = useGoogleAuth();
  const { form, signUpMutation } = useRegister();

  return (
    <section className="flex items-center px-6 py-12 justify-center bg-surface">
      <div className="flex flex-col gap-4 w-full max-w-105 animate-[fadeIn_0.7s_ease_both]">
        <div className="min-[901px]:hidden">
          <BrandLogo />
        </div>

        <div className="mb-4">
          <h1 className="font-bold text-[clamp(1.8rem,3vw,1rem)] leading-[1.15] text-text-primary mb-(--space-1) mt-(--space-6)">
            Create your account
          </h1>
          <p className="text-[0.95rem] text-text-secondary">
            {plan
              ? `You're subscribing to the ${getPlan(plan).label} plan. You'll review it before paying.`
              : "Sign up to choose a plan and start your assessment."}
          </p>
        </div>

        {/* TERMS: required for both Google and email sign-up */}
        <form.AppField name="acceptTerms">
          {(field) => (
            <label className="flex items-start gap-2 text-[0.85rem] text-text-secondary">
              <input
                type="checkbox"
                className="mt-1"
                checked={field.state.value}
                onChange={(e) => field.handleChange(e.target.checked)}
              />
              <span>
                I agree to the <a href="/terms" target="_blank" className="text-accent hover:underline">Terms of Service</a>{" "}
                and have read the <a href="/privacy" target="_blank" className="text-accent hover:underline">Privacy Notice</a>.
              </span>
            </label>
          )}
        </form.AppField>

        <form.Subscribe selector={(s) => s.values.acceptTerms}>
          {(accepted) => (
            <fieldset disabled={!accepted} className="border-none disabled:opacity-50">
              <GoogleButton
                label="Continue with Google"
                isLoading={googleLoading}
                onClick={handleGoogleSignIn}
              />
            </fieldset>
          )}
        </form.Subscribe>

        <p className="text-center text-[0.78rem] uppercase tracking-wider text-text-muted" role="separator">
          or sign up with email
        </p>

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (form.state.values.acceptTerms) form.handleSubmit();
          }}
          noValidate
        >
          <form.AppField name="firstName" validators={required("First name")}>
            {(field) => <field.TextField label="First name" type="text" autoComplete="given-name" required />}
          </form.AppField>

          <form.AppField name="lastName" validators={required("Last name")}>
            {(field) => <field.TextField label="Last name" type="text" autoComplete="family-name" required />}
          </form.AppField>

          <form.AppField
            name="email"
            validators={{
              onChange: ({ value }) =>
                /^\S+@\S+\.\S+$/.test(value) ? undefined : "Enter a valid email address",
            }}
          >
            {(field) => (
              <field.TextField label="Email" type="email" autoComplete="email" placeholder="you@email.com" required />
            )}
          </form.AppField>

          <form.AppField
            name="password"
            validators={{
              onChange: ({ value }) =>
                value.length >= 8 ? undefined : "Use at least 8 characters",
            }}
          >
            {(field) => <field.TextField label="Password" type="password" autoComplete="new-password" required />}
          </form.AppField>

          <form.AppField
            name="confirmPassword"
            validators={{
              onChangeListenTo: ["password"],
              onChange: ({ value, fieldApi }) =>
                value === fieldApi.form.getFieldValue("password") ? undefined : "Passwords don't match",
            }}
          >
            {(field) => <field.TextField label="Confirm password" type="password" autoComplete="new-password" required />}
          </form.AppField>

          {signUpMutation.data === "confirm" && (
            <p role="status" className="text-[0.85rem] text-text-secondary">
              Check your email for a confirmation link to finish signing up.
            </p>
          )}

          {signUpMutation.isError && (
            <p role="alert" className="text-[0.85rem] text-red-500">
              {signUpMutation.error.message}
            </p>
          )}

          <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting, s.values.acceptTerms]}>
            {([canSubmit, isSubmitting, accepted]) => (
              <Button
                type="submit"
                label="Create account"
                loading={isSubmitting || signUpMutation.isPending}
                disabled={!canSubmit || !accepted}
                className="mt-2"
              />
            )}
          </form.Subscribe>
        </form>

        <p className="text-center text-[0.88rem] text-text-muted">
          Already have an account?{" "}
          <a href="/login" className="text-accent font-medium hover:underline in-data-[theme='light']:text-[#071a35]">
            Sign in
          </a>
        </p>
      </div>
    </section>
  );
};

export default RegisterForm;