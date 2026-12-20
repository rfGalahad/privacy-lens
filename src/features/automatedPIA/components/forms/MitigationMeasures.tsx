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
import type { PIAStepProps } from './types'
import ControlSuggestions from './ControlSuggestions'


//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const MitigationMeasures = withForm({
  defaultValues: piaFormDefaultValues,
  props: {} as PIAStepProps,
  render: ({ 
    form, 
    handleBack, 
    handleNext, 
    currentStep, 
    totalSteps, 
    onSaveDraft, 
    isSavingDraft 
  }) => {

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

        {/* FORM */}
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

          <form.Subscribe selector={(s) => s.values.identifiedRisks}>
            {(risks) => (
              <form.Subscribe selector={(s) => s.values.additionalControlsSpecify}>
                {(controls) => (
                  <ControlSuggestions
                    risksText={risks ?? ''}
                    currentControls={controls ?? ''}
                    onAdd={(toAdd) => {
                      const current = (form.getFieldValue('additionalControlsSpecify') ?? '').trimEnd()
                      const lines = toAdd.map((c) => `- ${c}`).join('\n')
                      form.setFieldValue('additionalControlsRequired', 'yes')
                      form.setFieldValue('additionalControlsSpecify', current ? `${current}\n${lines}` : lines)
                    }}
                  />
                )}
              </form.Subscribe>
            )}
          </form.Subscribe>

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
                      label="Additional controls or safeguards"
                      hint="Suggested controls appear here. Add your own custom safeguards, one per line."
                      multiline
                      rows={6}
                    />
                  )}
                </form.AppField>
              )
            }
          </form.Subscribe>
        </div>

        {/* FORM BUTTONS */}
        <FormButtons
          onBack={handleBack}
          onNext={handleNextClick}
          backDisabled={currentStep === 1}
          onSaveDraft={onSaveDraft}          
          isSavingDraft={isSavingDraft}
        />
      </div>
    )
  },
})