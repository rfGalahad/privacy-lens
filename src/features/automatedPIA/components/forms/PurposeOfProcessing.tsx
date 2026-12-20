import { Target } from 'lucide-react'
import { withForm } from '@/lib/form'

import { FormButtons } from '../FormButtons'
import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import { YES_NO_NA_OPTIONS } from '../../schema/sharedEnums'
import {
  purposeOfProcessingSchema,
  purposeOfProcessingFieldNames,
  PROCESSING_CHARACTERISTIC_OPTIONS,
} from '../../schema/purposeOfProcessingSchema'

import { SectionHeader } from './SectionHeader'
import { PurposeDocuments } from './PurposeDocuments'
import type { PIAStepProps } from './types'

//-----------------------------------------------------------
// COMPONENTS
//-----------------------------------------------------------

export const PurposeOfProcessing = withForm({
  defaultValues: piaFormDefaultValues,
  props: {} as PIAStepProps,
  render: ({
    form,
    handleBack,
    handleNext,
    currentStep,
    totalSteps,
    onSaveDraft,
    isSavingDraft,
    piaId,
    ensurePiaId,
  }) => {
    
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
        <div className="flex flex-col gap-4 px-4">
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
            listeners={{
              onChange: ({ value }) => {
                // Clear the reference (and its stale errors) when leaving "Yes"
                if (value !== 'yes') {
                  form.setFieldValue('purposeDocumentReference', '')
                  form.setFieldMeta('purposeDocumentReference', (m) => ({
                    ...m,
                    errors: [],
                    errorMap: {},
                  }))
                }
              },
            }}
          >
            {(field) => (
              <field.RadioGroup
                legend="Is the purpose clearly defined and documented?"
                options={YES_NO_NA_OPTIONS}
              />
            )}
          </form.AppField>

          {/* Revealed only when "Yes" is selected */}
          <form.Subscribe selector={(s) => s.values.isPurposeDocumented}>
            {(isDocumented) =>
              isDocumented === 'yes' && (
                <div className="flex flex-col gap-4 rounded-md border border-border p-4">
                  <form.AppField
                    name="purposeDocumentReference"
                    validators={{
                      onChange: ({ value }) =>
                        !value.trim()
                          ? 'Please reference the document(s) that define the purpose'
                          : value.length > 500
                            ? 'Must be under 500 characters'
                            : undefined,
                      onBlur: ({ value }) =>
                        !value.trim()
                          ? 'Please reference the document(s) that define the purpose'
                          : undefined,
                    }}
                  >
                    {(field) => (
                      <field.TextField
                        label="Document Reference"
                        placeholder="e.g. Data Privacy Policy v2.1, Board Resolution No. 2024-12, Staff Manual §4.3"
                        multiline
                        rows={2}
                        required
                      />
                    )}
                  </form.AppField>

                  <PurposeDocuments piaId={piaId} ensurePiaId={ensurePiaId} />
                </div>
              )
            }
          </form.Subscribe>

          <form.AppField name="processingCharacteristics">
            {(field) => (
              <field.CheckboxGroup
                label="Does the processing involve any of the following?"
                options={PROCESSING_CHARACTERISTIC_OPTIONS}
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
          onSaveDraft={onSaveDraft}
          isSavingDraft={isSavingDraft}
        />
      </div>
    )
  },
})