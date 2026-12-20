import { ShieldCheck } from 'lucide-react'
import { withForm } from '@/lib/form'

import { FormButtons } from '../FormButtons'
import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import {
  securityMeasuresSchema,
  securityMeasuresFieldNames,
} from '../../schema/securityMeasuresSchema'
import SectionHeader from './SectionHeader'
import type { PIAStepProps } from './types'
import SecurityDocuments from './SecurityDocuments'


//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const SecurityMeasures = withForm({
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

      const hasStepErrors = securityMeasuresFieldNames.some(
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
          icon={ShieldCheck}
          title="Security Measures"
          step={{ current: currentStep, total: totalSteps }}
        />

        {/* FORM */}
        <div className='flex flex-col gap-4 px-4'>
          <form.AppField
            name="organizationalSafeguards"
            validators={{
              onChange: securityMeasuresSchema.shape.organizationalSafeguards,
              onBlur: securityMeasuresSchema.shape.organizationalSafeguards,
            }}
          >
            {(field) => (
              <field.TextField
                label="Organizational safeguards"
                placeholder="e.g. policies, procedures, staff training, access control rules"
                multiline
                rows={3}
                required
              />
            )}
          </form.AppField>

          <SecurityDocuments
            piaId={piaId}
            ensurePiaId={ensurePiaId}
            fieldKey="security-organizational"
            hint="Policies, procedures, training records. PDF or Word, up to 10 MB each."
            onChange={(docs) => form.setFieldValue('organizationalDocuments', docs)}
          />

          <form.AppField
            name="physicalSafeguards"
            validators={{
              onChange: securityMeasuresSchema.shape.physicalSafeguards,
              onBlur: securityMeasuresSchema.shape.physicalSafeguards,
            }}
          >
            {(field) => (
              <field.TextField
                label="Physical safeguards"
                placeholder="e.g. secured offices, locked cabinets, restricted areas"
                multiline
                rows={3}
                required
              />
            )}
          </form.AppField>

          <SecurityDocuments
            piaId={piaId}
            ensurePiaId={ensurePiaId}
            fieldKey="security-physical"
            hint="Facility policies, access control procedures. PDF or Word, up to 10 MB each."
            onChange={(docs) => form.setFieldValue('physicalDocuments', docs)}
          />

          <form.AppField
            name="technicalSafeguards"
            validators={{
              onChange: securityMeasuresSchema.shape.technicalSafeguards,
              onBlur: securityMeasuresSchema.shape.technicalSafeguards,
            }}
          >
            {(field) => (
              <field.TextField
                label="Technical safeguards"
                placeholder="e.g. encryption, authentication, firewalls, system access controls"
                multiline
                rows={3}
                required
              />
            )}
          </form.AppField>

          <SecurityDocuments
            piaId={piaId}
            ensurePiaId={ensurePiaId}
            fieldKey="security-technical"
            hint="System architecture diagrams, security policies. PDF or Word, up to 10 MB each."
            onChange={(docs) => form.setFieldValue('technicalDocuments', docs)}
          />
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