import { useAppForm } from "@/lib/form";
import { useMutation } from "@tanstack/react-query";

export type RegisterValues = {
  name: string;
  organization: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
};

// Replace with your sign-up call (same auth service as login).
const registerAccount = async (values: RegisterValues): Promise<void> => {
  throw new Error("Sign-up isn't connected yet.");
};

const defaultValues: RegisterValues = {
  name: "",
  organization: "",
  email: "",
  password: "",
  confirmPassword: "",
  acceptTerms: false,
};

export const useRegister = () => {
  const signUpMutation = useMutation({ mutationFn: registerAccount });

  const form = useAppForm({
    defaultValues,
    onSubmit: ({ value }) => signUpMutation.mutate(value),
  });

  return { form, signUpMutation };
};