import { useRef, useState } from 'react';
import {
  ClipboardList,
  Target,
  Database,
  Users,
  Scale,
  Workflow,
  Share2,
  Archive,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  FileSignature,
} from 'lucide-react';

import Alert from '@/components/feedback/Alert';
import { type FormStep, FormStepper } from '@/components/ui/FormStepper'
import { useStepper } from '@/hooks/useStepper';
import { useAppForm } from '@/lib/form';

import { piaFormDefaultValues, piaFormSchema } from '../schema/piaFormSchema';

import {
  GeneralInformation,
  PurposeOfProcessing,
  PersonalDataCollected,
  DataSubjects,
  LegalBasis,
  DataFlowStorage,
  DataSharing,
  DataRetention,
  SecurityMeasures,
  PrivacyRisks,
  MitigationMeasures,
  ApprovalSignOff,
  ScreeningChecklist,
} from '../components/forms';
import { useSubmitPia } from '../hooks/useSubmitPia';
import { PIAResultView } from '../components/results';
import { PIAAnalyzingView } from '../components/results/PIAAnalyzingView';
import { useSaveDraft } from '../hooks/useSaveDraft';
import { evaluateScreening } from '../utils/evaluateScreening';
import { screeningDefaultValues } from '../schema/screeningSchema';
import { isLargeScaleProcessing } from '../schema/generalInformationSchema';
import { saveDraft } from '@/lib/supabase/pia';


//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const PIA_FORM_STEPS: FormStep[] = [
  { id: 'general-information', label: 'General Information', icon: ClipboardList },
  { id: 'processing-purpose', label: 'Purpose of Processing', icon: Target },
  { id: 'personal-data-collected', label: 'Personal Data Collected', icon: Database },
  { id: 'data-subjects', label: 'Data Subjects', icon: Users },
  { id: 'legal-basis', label: 'Legal Basis for Processing', icon: Scale },
  { id: 'data-flow-storage', label: 'Data Flow & Processing Lifecycle', icon: Workflow },
  { id: 'data-sharing', label: 'Data Sharing', icon: Share2 },
  { id: 'data-retention', label: 'Data Retention', icon: Archive },
  { id: 'security-measures', label: 'Security Measures', icon: ShieldCheck },
  { id: 'privacy-risks', label: 'Privacy Risks Identified', icon: AlertTriangle },
  { id: 'mitigation-measures', label: 'Mitigation Measures', icon: ShieldAlert },
  { id: 'approval-sign-off', label: 'Approval and Sign-off', icon: FileSignature },
];

//-----------------------------------------------------------
// QUICK START PIA PAGE
//-----------------------------------------------------------

export const QuickStartPIAPage = () => {

  const [phase, setPhase] = useState<'screening' | 'form'>('screening');
  const [piaId, setPiaId] = useState<string | undefined>();
  const screeningForm = useAppForm({ defaultValues: screeningDefaultValues });

  const {
    activeStep,
    page,
    handleStepClick,
    handleBack,
    handleNext
  } = useStepper(PIA_FORM_STEPS.length);

  // The draft's id. A ref (not state) so a retry always sees it, even before a re-render.
  // Set as soon as the draft is saved, so a failed analysis doesn't lose it.
  const piaIdRef = useRef<string | undefined>(undefined);
  const rememberPiaId = (id: string) => { piaIdRef.current = id; setPiaId(id); };

  const {
    mutate,
    data,
    isPending,
    isError
  } = useSubmitPia({ onSaved: rememberPiaId });
  
  const analysis = data?.analysis;

  const form = useAppForm({
    defaultValues: piaFormDefaultValues,
    validators: { onSubmit: piaFormSchema },
    onSubmit: ({ value }) => {
      if (isPending) return
      const today = new Date().toLocaleDateString('en-CA') // local date, YYYY-MM-DD
      mutate({
        values: { ...value, preparedBy: { ...value.preparedBy, date: today } },
        id: piaIdRef.current,
      })
    },
  });

  const saveDraftMutation = useSaveDraft({ onSaved: rememberPiaId });

  const pendingPiaIdRef = useRef<Promise<string> | null>(null);

  const ensurePiaId = async () => {
    if (piaIdRef.current) return piaIdRef.current;
    pendingPiaIdRef.current ??= saveDraft(form.state.values)
      .then((id) => { rememberPiaId(id); return id; })
      .finally(() => { pendingPiaIdRef.current = null; });
    return pendingPiaIdRef.current;
  };

  const stepProps = {
    form,
    handleBack,
    handleNext,
    currentStep: page,
    totalSteps: PIA_FORM_STEPS.length,
    isSubmitting: false,
    onSaveDraft: () =>
      saveDraftMutation.mutate({ values: form.state.values, id: piaIdRef.current }),
    isSavingDraft: saveDraftMutation.isPending || isPending,
    piaId,
    ensurePiaId,
  };

  if (isPending) {
    return (
      <div className="mx-auto flex flex-col gap-6 pt-6">
        <PIAAnalyzingView />
      </div>
    );
  }

  if (analysis) {
    return (
      <div className="mx-auto flex flex-col gap-6 pt-6">
        <PIAResultView analysis={analysis} />
      </div>
    );
  }

  if (phase === 'screening') {
    return (
      <div className="mx-auto flex flex-col gap-6 pt-6">
        <ScreeningChecklist form={screeningForm} onContinue={() => setPhase('form')} />
      </div>
    );
  }

  return (
    <div className="mx-auto flex flex-col gap-6 pt-6">

      {!isError && (
        <Alert variant="error" title="Analysis failed">
          Your draft was saved. Please try submitting again.
        </Alert>
      )}

      <div className="flex items-center justify-between text-sm">
        <screeningForm.Subscribe selector={(s) => s.values}>
          {(screeningValues) => (
            <form.Subscribe selector={(s) => s.values.estimatedDataSubjects}>
              {(count) => {
                const mandatory =
                  evaluateScreening(screeningValues).mandatory || isLargeScaleProcessing(count)
                return (
                  <span className="opacity-70">
                    {mandatory ? 'Full PIA mandatory' : 'Full PIA optional'}
                  </span>
                )
              }}
            </form.Subscribe>
          )}
        </screeningForm.Subscribe>
      </div>

      <FormStepper
        steps={PIA_FORM_STEPS}
        activeStep={activeStep}
        onStepClick={handleStepClick}
      />

      <div className="flex flex-col gap-6 overflow-hidden rounded-md border border-border bg-surface shadow-sm">
        <div className="flex flex-col">
          {page === 0 && <GeneralInformation {...stepProps} />}
          {page === 2 && <PurposeOfProcessing {...stepProps} />}
          {page === 3 && <PersonalDataCollected {...stepProps} />}
          {page === 4 && <DataSubjects {...stepProps} />}
          {page === 5 && <LegalBasis {...stepProps} />}
          {page === 6 && <DataFlowStorage {...stepProps} />}
          {page === 7 && <DataSharing {...stepProps} />}
          {page === 8 && <DataRetention {...stepProps} />}
          {page === 9 && <SecurityMeasures {...stepProps} />}
          {page === 10 && <PrivacyRisks {...stepProps} />}
          {page === 11 && <MitigationMeasures {...stepProps} />}
          {page === 1 && <ApprovalSignOff {...stepProps} />}
        </div>
      </div>
    </div>
  )
}