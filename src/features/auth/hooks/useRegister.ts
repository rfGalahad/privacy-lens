import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAppForm } from "@/lib/form";

import { signUpWithPassword } from "@/lib/supabase/registration";
import { checkoutPath, resolvePlan } from "../plans";

export type RegisterValues = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
};

const defaultValues: RegisterValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  acceptTerms: false,
};

const confirmRedirect = () => {
  const plan = resolvePlan(null);
  // The plan goes in the link so it survives opening the email in a new tab.
  return `${window.location.origin}/register${plan ? `?plan=${plan}` : ""}`;
};

const registerAccount = (values: RegisterValues) => {
  if (!values.acceptTerms) throw new Error("Accept the terms to continue");

  return signUpWithPassword({ ...values, redirectTo: confirmRedirect() });
};

export const useRegister = () => {
  const navigate = useNavigate();

  const signUpMutation = useMutation({
    mutationFn: async (values: RegisterValues) => registerAccount(values),
    onSuccess: (status, values) => {
      if (status === "confirm") {
        navigate("/check-email", {
          state: { email: values.email.trim(), redirectTo: confirmRedirect() },
        });
        return;
      }
      const plan = resolvePlan(null);
      // Full reload, so the new role is loaded.
      window.location.assign(plan ? checkoutPath(plan) : "/subscribe");
    },
  });

  const form = useAppForm({
    defaultValues,
    onSubmit: ({ value }) => signUpMutation.mutate(value),
  });

  return { form, signUpMutation };
};