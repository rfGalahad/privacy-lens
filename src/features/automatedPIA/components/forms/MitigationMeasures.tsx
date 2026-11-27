import { ShieldAlert } from 'lucide-react'
import { withForm } from '@/lib/form'

import { FormButtons } from '../FormButtons'
import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import { YES_NO_NA_OPTIONS } from '../../schema/sharedEnums'
import {
  mitigationMeasuresSchema,
  mitigationMeasuresFieldNames,
} from '../../schema/mitigationMeasuresSchema'
import SectionHeader from './SectionHeader'

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type MitigationMeasuresProps = {
  handleBack: () => void;
  handleNext: () => void;
  currentStep: number;
  totalSteps: number;
}

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const MitigationMeasures = withForm({
  defaultValues: piaFormDefaultValues,
  props: {} as MitigationMeasuresProps,
  render: ({ form, handleBack, handleNext, currentStep, totalSteps }) => {

    const handleNextClick = async () => {
      await form.validateAllFields('submit')

      const hasStepErrors = mitigationMeasuresFieldNames.some(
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
          icon={ShieldAlert}
          title="Mitigation Measures"
          step={{ current: currentStep, total: totalSteps }}
        />

        <div className='flex flex-col gap-4 px-4'>
          <form.AppField
            name="existingControls"
            validators={{
              onChange: mitigationMeasuresSchema.shape.existingControls,
              onBlur: mitigationMeasuresSchema.shape.existingControls,
            }}
          >
            {(field) => (
              <field.TextField
                label="What existing controls or measures are currently in place to address the identified privacy risks?"
                multiline
                rows={4}
                required
              />
            )}
          </form.AppField>

          <form.AppField
            name="additionalControlsRequired"
            validators={{
              onChange: mitigationMeasuresSchema.shape.additionalControlsRequired,
            }}
          >
            {(field) => (
              <field.RadioGroup
                legend="Are there additional controls or mitigation measures required?"
                options={YES_NO_NA_OPTIONS}
              />
            )}
          </form.AppField>

          <form.Subscribe selector={(state) => state.values.additionalControlsRequired}>
            {(value) =>
              value === 'yes' && (
                <form.AppField name="additionalControlsSpecify">
                  {(field) => (
                    <field.TextField
                      label="Please specify"
                      multiline
                      rows={3}
                    />
                  )}
                </form.AppField>
              )
            }
          </form.Subscribe>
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