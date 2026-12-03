export type PIAStepProps = {
  handleBack: () => void;
  handleNext: () => void;
  currentStep: number;
  totalSteps: number;
  isSubmitting: boolean;
  onSaveDraft?: () => void;
  isSavingDraft?: boolean;
}