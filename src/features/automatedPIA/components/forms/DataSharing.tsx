import { Share2 } from 'lucide-react'
import { withForm } from '@/lib/form'

import { FormButtons } from '../FormButtons'
import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import { YES_NO_NA_OPTIONS } from '../../schema/sharedEnums'
import {
  dataSharingSchema,
  dataSharingFieldNames,
} from '../../schema/dataSharingSchema'
import SectionHeader from './SectionHeader'
import type { PIAStepProps } from './types'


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
    isSavingDraft 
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
        <div className='flex flex-col gap-4 px-4'>
          <form.AppField
            name="isDataShared"
            validators={{
              onChange: dataSharingSchema.shape.isDataShared,
            }}
          >
            {(field) => (
              <field.RadioGroup
                legend="Is personal data shared with third parties?"
                options={YES_NO_NA_OPTIONS}
              />
            )}
          </form.AppField>

          <form.Subscribe selector={(state) => state.values.isDataShared}>
            {(value) =>
              value === 'yes' && (
                <form.AppField name="thirdPartyRecipients">
                  {(field) => (
                    <field.TextField
                      label="Identify the third-party recipients and purpose of sharing"
                      placeholder="e.g. service providers, regulators, partners"
                      multiline
                      rows={3}
                    />
                  )}
                </form.AppField>
              )
            }
          </form.Subscribe>

          <form.AppField
            name="hasSharingAgreement"
            validators={{
              onChange: dataSharingSchema.shape.hasSharingAgreement,
            }}
          >
            {(field) => (
              <field.RadioGroup
                legend="Is there a data sharing or processing agreement in place with third parties?"
                options={YES_NO_NA_OPTIONS}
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