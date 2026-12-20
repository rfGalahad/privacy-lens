import { AlertTriangle } from 'lucide-react'
import { withForm } from '@/lib/form'

import { FormButtons } from '../FormButtons'
import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import {
  privacyRisksSchema,
  privacyRisksFieldNames,
} from '../../schema/privacyRisksSchema'
import SectionHeader from './SectionHeader'
import type { PIAStepProps } from './types'
import RiskPicker from './RiskPicker'


//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const PrivacyRisks = withForm({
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

        {/* FORM */}
        <div className="flex flex-col gap-4 px-4">
          <form.Subscribe selector={(s) => s.values.identifiedRisks}>
            {(current) => (
              <RiskPicker
                currentValue={current ?? ''}
                onAdd={(risk) => {
                  const trimmed = (current ?? '').trimEnd()
                  form.setFieldValue('identifiedRisks', trimmed ? `${trimmed}\n- ${risk}` : `- ${risk}`)
                  form.validateField('identifiedRisks', 'change')
                }}
              />
            )}
          </form.Subscribe>

          <form.AppField
            name="identifiedRisks"
            validators={{
              onChange: privacyRisksSchema.shape.identifiedRisks,
              onBlur: privacyRisksSchema.shape.identifiedRisks,
            }}
          >
            {(field) => (
              <field.TextField
                label="Identified privacy risks"
                hint="Add standard risks above, or type your own. One risk per line."
                placeholder="e.g. unauthorized access, data leakage, excessive data collection"
                multiline
                rows={6}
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
          onSaveDraft={onSaveDraft}          
          isSavingDraft={isSavingDraft}
        />
      </div>
    )
  },
})