import { Archive } from 'lucide-react'
import { withForm } from '@/lib/form'

import { FormButtons } from '../FormButtons'
import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import { DISPOSAL_METHOD_OPTIONS } from '../../constants/piaOptions'
import {
  dataRetentionSchema,
  dataRetentionFieldNames,
} from '../../schema/dataRetentionSchema'
import SectionHeader from './SectionHeader'
import type { PIAStepProps } from './types'


//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const DataRetention = withForm({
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

      const hasStepErrors = dataRetentionFieldNames.some(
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
          icon={Archive}
          title="Data Retention"
          step={{ current: currentStep, total: totalSteps }}
        />

        {/* FORM */}
        <div className='flex flex-col gap-4 px-4'>
          <form.AppField
            name="retentionPeriod"
            validators={{
              onChange: dataRetentionSchema.shape.retentionPeriod,
              onBlur: dataRetentionSchema.shape.retentionPeriod,
            }}
          >
            {(field) => (
              <field.TextField
                label="What is the retention period for personal data?"
                placeholder="e.g. 5 years after last transaction"
                required
              />
            )}
          </form.AppField>

          <form.AppField
            name="disposalMethods"
            validators={{ onChange: dataRetentionSchema.shape.disposalMethods }}
            listeners={{
              onChange: ({ value }) => {
                if (!value.includes('others')) {
                  form.setFieldValue('disposalOtherSpecify', '')
                  form.setFieldMeta('disposalOtherSpecify', (m) => ({ ...m, errors: [], errorMap: {} }))
                }
              },
            }}
          >
            {(field) => (
              <field.CheckboxGroup
                label="How is personal data disposed of after the retention period?"
                options={DISPOSAL_METHOD_OPTIONS}
                required
              />
            )}
          </form.AppField>

          <form.Subscribe selector={(s) => s.values.disposalMethods}>
            {(disposalMethods) =>
              disposalMethods?.includes('others') && (
                <form.AppField
                  name="disposalOtherSpecify"
                  validators={{
                    onChange: ({ value, fieldApi }) =>
                      fieldApi.form.getFieldValue('disposalMethods')?.includes('others') && !value?.trim()
                        ? 'Please specify the other disposal method'
                        : undefined,
                  }}
                >
                  {(field) => (
                    <field.TextField label="Please specify" placeholder="Other disposal method" required />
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