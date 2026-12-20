import { Database } from 'lucide-react'
import { withForm } from '@/lib/form'

import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import { DATA_CATEGORY_OPTIONS, VULNERABLE_GROUP_OPTIONS } from '../../constants/piaOptions'
import {
  personalDataCollectedSchema,
  personalDataCollectedFieldNames,
} from '../../schema/personalDataCollectedSchema'
import { FormButtons } from '../FormButtons'
import SectionHeader from './SectionHeader'
import type { PIAStepProps } from './types'


//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const PersonalDataCollected = withForm({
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
  }) => {

    const handleNextClick = async () => {
      await form.validateAllFields('submit')

      const hasStepErrors = personalDataCollectedFieldNames.some(
        (name) => (form.getFieldMeta(name)?.errors?.length ?? 0) > 0
      )

      if (!hasStepErrors) handleNext();
    }

    return (
      <div className="flex flex-col gap-6">
        {/* HEADER */}
        <SectionHeader
          icon={Database}
          title="Personal Data Collected"
          step={{ current: currentStep, total: totalSteps }}
        />

        {/* FORM */}
        <div className="flex flex-col gap-4 px-4">
          <form.AppField
            name="dataCategories"
            validators={{
              onChange: personalDataCollectedSchema.shape.dataCategories,
            }}
          >
            {(field) => (
              <field.CheckboxGroup
                label="What categories of personal data are collected?"
                options={DATA_CATEGORY_OPTIONS}
                required
              />
            )}
          </form.AppField>

          <form.AppField
            name="specificDataElements"
            validators={{
              onChange: personalDataCollectedSchema.shape.specificDataElements,
            }}
          >
            {(field) => (
              <field.ListInput
                label="List specific data elements collected"
                placeholder="e.g. Full name, email address, national ID number"
                hint="Add one item at a time."
                required
              />
            )}
          </form.AppField>

          <form.AppField
            name="vulnerableGroupsInvolved"
            validators={{
              onChange: personalDataCollectedSchema.shape.vulnerableGroupsInvolved,
            }}
          >
            {(field) => (
              <field.CheckboxGroup
                label="Are Vulnerable Groups involved?"
                options={VULNERABLE_GROUP_OPTIONS}
                exclusiveValue="none"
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