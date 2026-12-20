import { Scale } from 'lucide-react'
import { withForm } from '@/lib/form'

import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import { LEGAL_BASIS_OPTIONS } from '../../constants/piaOptions'
import {
  legalBasisSchema,
  legalBasisFieldNames,
} from '../../schema/legalBasisSchema'
import { FormButtons } from '../FormButtons'
import { SectionHeader } from './SectionHeader'
import type { PIAStepProps } from './types'
import LiaDocuments from './LiaDocuments'

//-----------------------------------------------------------
// COMPONENTS
//-----------------------------------------------------------

export const LegalBasis = withForm({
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
    ensurePiaId
  }) => {

    const handleNextClick = async () => {
      await form.validateAllFields('submit')

      const hasStepErrors = legalBasisFieldNames.some(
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
          icon={Scale}
          title="Legal Basis"
          step={{ current: currentStep, total: totalSteps }}
        />

        {/* FORM */}
        <div className="flex flex-col gap-4 px-4">
          <form.AppField
            name="legalBasis"
            validators={{ onChange: legalBasisSchema.shape.legalBasis }}
            listeners={{
              onChange: ({ value }) => {
                if (!value.includes('others')) {
                  form.setFieldValue('legalBasisOtherSpecify', '')
                  form.setFieldMeta('legalBasisOtherSpecify', (m) => ({ ...m, errors: [], errorMap: {} }))
                }
                if (!value.includes('legitimate_interests')) {
                  form.setFieldValue('legitimateInterestSummary', '')
                  form.setFieldMeta('legitimateInterestSummary', (m) => ({ ...m, errors: [], errorMap: {} }))
                }
              },
            }}
          >
            {(field) => (
              <field.CheckboxGroup
                label="What is the legal basis for processing personal data?"
                options={LEGAL_BASIS_OPTIONS}
                required
              />
            )}
          </form.AppField>

          {/* Others → required specify */}
          <form.Subscribe selector={(state) => state.values.legalBasis}>
            {(legalBasis) =>
              legalBasis?.includes('others') && (
                <form.AppField
                  name="legalBasisOtherSpecify"
                  validators={{
                    onChange: ({ value, fieldApi }) =>
                      fieldApi.form.getFieldValue('legalBasis')?.includes('others') && !value?.trim()
                        ? 'Please specify the other legal basis'
                        : undefined,
                  }}
                >
                  {(field) => (
                    <field.TextField label="Please specify" placeholder="Other legal basis" />
                  )}
                </form.AppField>
              )
            }
          </form.Subscribe>

          {/* Legitimate Interests → LIA summary or attachment */}
          <form.Subscribe selector={(s) => s.values.legalBasis}>
            {(legalBasis) =>
              legalBasis?.includes('legitimate_interests') && (
                <div className="flex flex-col gap-4 rounded-md border border-border p-4">
                  <p className="text-sm text-text-secondary">
                    Relying on legitimate interests requires a Legitimate Interest Assessment (LIA).
                    Provide a summary, attach the full assessment, or both.
                  </p>

                  <form.AppField
                    name="legitimateInterestSummary"
                    validators={{
                      onChangeListenTo: ['legitimateInterestDocuments', 'legalBasis'],
                      onChange: ({ value, fieldApi }) => {
                        const f = fieldApi.form
                        const selected = f.getFieldValue('legalBasis')?.includes('legitimate_interests')
                        const hasDocs = (f.getFieldValue('legitimateInterestDocuments')?.length ?? 0) > 0
                        return selected && !value?.trim() && !hasDocs
                          ? 'Please provide an LIA summary or attach the assessment'
                          : undefined
                      },
                    }}
                  >
                    {(field) => (
                      <field.TextField
                        multiline
                        rows={4}
                        label="LIA summary"
                        placeholder="Purpose, necessity, and balancing of interests against the data subjects' rights"
                      />
                    )}
                  </form.AppField>

                  <LiaDocuments
                    piaId={piaId}
                    ensurePiaId={ensurePiaId}
                    onChange={(docs) => form.setFieldValue('legitimateInterestDocuments', docs)}
                  />
                </div>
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