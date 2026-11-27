import { Target } from 'lucide-react'
import { withForm } from '@/lib/form'

import { FormButtons } from '../FormButtons'
import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import { YES_NO_NA_OPTIONS } from '../../schema/sharedEnums'
import {
  purposeOfProcessingSchema,
  purposeOfProcessingFieldNames,
} from '../../schema/purposeOfProcessingSchema'
import SectionHeader from './SectionHeader'

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type PurposeOfProcessingProps = {
  handleBack: () => void;
  handleNext: () => void;
  currentStep: number;
  totalSteps: number;
}

//-----------------------------------------------------------
// COMPONENTS
//-----------------------------------------------------------

export const PurposeOfProcessing = withForm({
  defaultValues: piaFormDefaultValues,
  props: {} as PurposeOfProcessingProps,
  render: ({ form, handleBack, handleNext, currentStep, totalSteps }) => {

    const handleNextClick = async () => {
      await form.validateAllFields('submit')

      const hasStepErrors = purposeOfProcessingFieldNames.some(
        (name) => (form.getFieldMeta(name)?.errors?.length ?? 0) > 0
      )

      if (!hasStepErrors) {
        handleNext()
      }
    }

    return (
      <div className="flex flex-col gap-6">
        {/* HEADER */}
        <SectionHeader
          icon={Target}
          title="Purpose of Processing"
          step={{ current: currentStep, total: totalSteps }}
        />

        {/* FORM */}
        <div className='flex flex-col gap-4 px-4'>
          <form.AppField
            name="purposeOfProcessing"
            validators={{
              onChange: purposeOfProcessingSchema.shape.purposeOfProcessing,
              onBlur: purposeOfProcessingSchema.shape.purposeOfProcessing,
            }}
          >
            {(field) => (
              <field.TextField
                label="What is the purpose of processing personal data?"
                placeholder="Describe the purpose"
                multiline
                rows={4}
                required
              />
            )}
          </form.AppField>

          <form.AppField
            name="isPurposeDocumented"
            validators={{
              onChange: purposeOfProcessingSchema.shape.isPurposeDocumented,
            }}
          >
            {(field) => (
              <field.RadioGroup
                legend="Is the purpose clearly defined and documented?"
                options={YES_NO_NA_OPTIONS}
              />
            )}
          </form.AppField>

          <form.AppField
            name="consequencesOfNotCollecting"
            validators={{
              onChange: purposeOfProcessingSchema.shape.consequencesOfNotCollecting,
              onBlur: purposeOfProcessingSchema.shape.consequencesOfNotCollecting,
            }}
          >
            {(field) => (
              <field.TextField
                label="What would happen if the personal data is not collected?"
                placeholder="Describe the consequences"
                multiline
                rows={4}
                required
              />
            )}
          </form.AppField>
        </div>

        {/* FORM BUTTONS */}
        <FormButtons
          onBack={handleBack}
          onNext={handleNextClick}
          backDisabled={currentStep === 1}
        />
      </div>
    )
  },
})