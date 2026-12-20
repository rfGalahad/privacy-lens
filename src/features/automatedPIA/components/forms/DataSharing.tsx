import { Share2 } from 'lucide-react'
import { withForm } from '@/lib/form'

import { FormButtons } from '../FormButtons'
import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import { YES_NO_NA_OPTIONS } from '../../schema/sharedEnums'
import {
  dataSharingSchema,
  dataSharingFieldNames,
  thirdPartySchema,
} from '../../schema/dataSharingSchema'
import SectionHeader from './SectionHeader'
import type { PIAStepProps } from './types'
import SharingAgreementDocuments from './SharingAgreementDocuments'


//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const DataSharing = withForm({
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

      const hasStepErrors = dataSharingFieldNames.some(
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
          icon={Share2}
          title="Data Sharing"
          step={{ current: currentStep, total: totalSteps }}
        />

        {/* FORM */}
        <div className="flex flex-col gap-4 px-4">
          <form.AppField
            name="isDataShared"
            validators={{ onChange: dataSharingSchema.shape.isDataShared }}
            listeners={{
              onChange: ({ value }) => {
                if (value === 'yes') {
                  if (form.getFieldValue('thirdParties').length === 0) {
                    form.setFieldValue('thirdParties', [{ name: '', purpose: '' }])
                  }
                } else {
                  form.setFieldValue('thirdParties', [])
                  form.setFieldValue('isCrossBorderTransfer', 'na')
                }
              },
            }}
          >
            {(field) => (
              <field.RadioGroup
                legend="Is personal data shared with third parties?"
                options={YES_NO_NA_OPTIONS}
              />
            )}
          </form.AppField>

          <form.Subscribe selector={(s) => s.values.isDataShared}>
            {(isShared) =>
              isShared === 'yes' && (
                <div className="flex flex-col gap-4 rounded-md border border-border p-4">
                  <form.AppField
                    name="thirdParties"
                    mode="array"
                    validators={{
                      onChange: ({ value }) =>
                        value.length === 0 ? 'Please add at least one third party' : undefined,
                    }}
                  >
                    {(arrayField) => (
                      <div className="flex flex-col gap-4">
                        {arrayField.state.value.map((_, i) => (
                          <div key={i} className="flex flex-col gap-3 rounded-md border border-border p-3">
                            <form.AppField
                              name={`thirdParties[${i}].name`}
                              validators={{ onChange: thirdPartySchema.shape.name }}
                            >
                              {(f) => (
                                <f.TextField
                                  label="Name of third party"
                                  placeholder="e.g. payroll provider, regulator, partner"
                                  required
                                />
                              )}
                            </form.AppField>

                            <form.AppField
                              name={`thirdParties[${i}].purpose`}
                              validators={{ onChange: thirdPartySchema.shape.purpose }}
                            >
                              {(f) => (
                                <f.TextField
                                  label="Purpose of sharing"
                                  placeholder="Why is the data shared with this party?"
                                  multiline
                                  rows={2}
                                  required
                                />
                              )}
                            </form.AppField>

                            {arrayField.state.value.length > 1 && (
                              <button
                                type="button"
                                className="self-start text-sm underline"
                                onClick={() => arrayField.removeValue(i)}
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        ))}

                        {arrayField.state.meta.errors.length > 0 && (
                          <span role="alert" className="text-sm text-danger">
                            {String(arrayField.state.meta.errors[0])}
                          </span>
                        )}

                        <button
                          type="button"
                          className="self-start rounded-md border border-border px-3 py-2 text-sm"
                          onClick={() => arrayField.pushValue({ name: '', purpose: '' })}
                        >
                          + Add another third party
                        </button>
                      </div>
                    )}
                  </form.AppField>

                  <form.AppField name="isCrossBorderTransfer">
                    {(field) => (
                      <field.RadioGroup
                        legend="Does the sharing involve a cross-border transfer of personal data?"
                        options={YES_NO_NA_OPTIONS}
                      />
                    )}
                  </form.AppField>
                </div>
              )
            }
          </form.Subscribe>

          <form.AppField
            name="hasSharingAgreement"
            validators={{ onChange: dataSharingSchema.shape.hasSharingAgreement }}
            listeners={{
              onChange: ({ value }) => {
                if (value !== 'yes') {
                  form.setFieldValue('sharingAgreementLink', '')
                  form.setFieldMeta('sharingAgreementLink', (m) => ({ ...m, errors: [], errorMap: {} }))
                }
              },
            }}
          >
            {(field) => (
              <field.RadioGroup
                legend="Is there a data sharing or processing agreement in place with third parties?"
                options={YES_NO_NA_OPTIONS}
              />
            )}
          </form.AppField>

          <form.Subscribe selector={(s) => s.values.hasSharingAgreement}>
            {(hasAgreement) =>
              hasAgreement === 'yes' && (
                <div className="flex flex-col gap-4 rounded-md border border-border p-4">
                  <p className="text-sm text-text-secondary">
                    Provide evidence of the agreement. Upload the document, link to it, or both.
                  </p>

                  <SharingAgreementDocuments
                    piaId={piaId}
                    ensurePiaId={ensurePiaId}
                    onChange={(docs) => form.setFieldValue('sharingAgreementDocuments', docs)}
                  />

                  <form.AppField
                    name="sharingAgreementLink"
                    validators={{
                      onChangeListenTo: ['sharingAgreementDocuments', 'hasSharingAgreement'],
                      onChange: ({ value, fieldApi }) => {
                        const f = fieldApi.form
                        if (f.getFieldValue('hasSharingAgreement') !== 'yes') return undefined
                        const hasDocs = (f.getFieldValue('sharingAgreementDocuments')?.length ?? 0) > 0
                        const link = value?.trim()
                        if (!link) {
                          return hasDocs ? undefined : 'Please upload or link the agreement (DSA, DPA, or NDA)'
                        }
                        try {
                          new URL(link)
                          return undefined
                        } catch {
                          return 'Please enter a valid URL (include https://)'
                        }
                      },
                    }}
                  >
                    {(field) => (
                      <field.TextField
                        label="Link to agreement"
                        placeholder="https://..."
                        hint="Optional if a document is uploaded"
                      />
                    )}
                  </form.AppField>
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