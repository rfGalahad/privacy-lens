import { AlertTriangle } from 'lucide-react'
import { withForm } from '@/lib/form'

import { FormButtons } from '../FormButtons'
import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import {
  privacyRisksSchema,
  privacyRisksFieldNames,
} from '../../schema/privacyRisksSchema'
import SectionHeader from './SectionHeader'

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type PrivacyRisksProps = {
  handleBack: () => void;
  handleNext: () => void;
  currentStep: number;
  totalSteps: number;
}

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const PrivacyRisks = withForm({
  defaultValues: piaFormDefaultValues,
  props: {} as PrivacyRisksProps,
  render: ({ form, handleBack, handleNext, currentStep, totalSteps }) => {

    const handleNextClick = async () => {
      await form.validateAllFields('submit')

      const hasStepErrors = privacyRisksFieldNames.some(
        (name) => (form.getFieldMeta(name)?.errors?.length ?? 0) > 0
      )

      if (!hasStepErrors) {
        handleNext()
      }
    }

    return (
      <div className="flex flex-col gap-6 bg-surface rounded-sm">
        {/* HEADER */}
        <SectionHeader
          icon={AlertTriangle}
          title="Privacy Risks Identified"
          step={{ current: currentStep, total: totalSteps }}
        />

        <div className='flex flex-col gap-4 px-4'>
          <form.AppField
            name="identifiedRisks"
            validators={{
              onChange: privacyRisksSchema.shape.identifiedRisks,
              onBlur: privacyRisksSchema.shape.identifiedRisks,
            }}
          >
            {(field) => (
              <field.TextField
                label="Identify potential privacy risks related to the processing of personal data"
                placeholder="e.g. unauthorized access, data leakage, excessive data collection"
                multiline
                rows={4}
                required
              />
            )}
          </form.AppField>
        </div>

        <FormButtons
          onBack={handleBack}
          onNext={handleNextClick}
          backDisabled={currentStep === 1}
        />
      </div>
    )
  },
})