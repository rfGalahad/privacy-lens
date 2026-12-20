import { FileText } from 'lucide-react'
import { withForm } from '@/lib/form'

import { FormButtons } from '../FormButtons'
import { DEPARTMENT_OPTIONS, DEPARTMENT_OTHER_VALUE } from '../../constants/departments'
import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import {
  generalInformationSchema,
  generalInformationFieldNames,
  isLargeScaleProcessing,
  LARGE_SCALE_THRESHOLD,
} from '../../schema/generalInformationSchema'
import SectionHeader from './SectionHeader'
import type { PIAStepProps } from './types'


export const GeneralInformation = withForm({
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

      const hasStepErrors = generalInformationFieldNames.some(
        (name) => (form.getFieldMeta(name)?.errors?.length ?? 0) > 0
      )

      if (!hasStepErrors) handleNext()
    }

    return (
      <div className="flex flex-col gap-6">
        {/* HEADER */}
        <SectionHeader
          icon={FileText}
          title="General Information"
          step={{ current: currentStep, total: totalSteps }}
        />

        {/* FORM */}
        <div className="flex flex-col gap-4 px-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <form.AppField
              name="projectName"
              validators={{ onSubmit: generalInformationSchema.shape.projectName }}
            >
              {(field) => (
                <field.TextField
                  label="Project / System / Process Name"
                  placeholder="e.g. Customer Data Platform Migration"
                  required
                />
              )}
            </form.AppField>

            <form.AppField
              name="department"
              validators={{ onSubmit: generalInformationSchema.shape.department }}
              listeners={{
                onChange: ({ value }) => {
                  if (value !== DEPARTMENT_OTHER_VALUE) {
                    form.setFieldValue('departmentOtherSpecify', '')
                    form.setFieldMeta('departmentOtherSpecify', (m) => ({ ...m, errors: [], errorMap: {} }))
                  }
                },
              }}
            >
              {(field) => (
                <field.ComboBox
                  label="Department"
                  placeholder="Select a department"
                  options={DEPARTMENT_OPTIONS}
                  required
                />
              )}
            </form.AppField>
          </div>

          {/* Revealed only when "Others" is selected */}
          <form.Subscribe selector={(s) => s.values.department}>
            {(department) =>
              department === DEPARTMENT_OTHER_VALUE && (
                <form.AppField
                  name="departmentOtherSpecify"
                  validators={{
                    onSubmit: ({ value }) => {
                      const trimmed = value.trim()
                      if (!trimmed) return 'Please specify your department'
                      if (trimmed.length > 200) return 'Department must be under 200 characters'
                      return undefined
                    },
                  }}
                >
                  {(field) => (
                    <field.TextField
                      label="Specify Department"
                      placeholder="Enter your department or unit name"
                      required
                    />
                  )}
                </form.AppField>
              )
            }
          </form.Subscribe>

          <form.AppField
            name="projectDescription"
            validators={{ onSubmit: generalInformationSchema.shape.projectDescription }}
          >
            {(field) => (
              <field.TextField
                label="Project Description"
                placeholder="Briefly describe the project, its objectives, and scope"
                multiline
                rows={4}
                required
              />
            )}
          </form.AppField>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <form.AppField
              name="responsibleOfficerName"
              validators={{ onSubmit: generalInformationSchema.shape.responsibleOfficerName }}
            >
              {(field) => (
                <field.TextField label="Responsible Officer" placeholder="Full name" required />
              )}
            </form.AppField>

            <form.AppField
              name="responsibleOfficerEmail"
              validators={{ onSubmit: generalInformationSchema.shape.responsibleOfficerEmail }}
            >
              {(field) => (
                <field.TextField
                  label="Responsible Officer Email"
                  type="email"
                  placeholder="name@organization.com"
                  required
                />
              )}
            </form.AppField>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <form.AppField name="responsibleOfficerPhone">
              {(field) => (
                <field.TextField label="Responsible Officer Phone" placeholder="Optional" type="tel" />
              )}
            </form.AppField>

            <form.AppField
              name="dateOfAssessment"
              validators={{ onSubmit: generalInformationSchema.shape.dateOfAssessment }}
            >
              {(field) => (
                <field.TextField label="Project Start Date" type="date" required />
              )}
            </form.AppField>
          </div>

          <div className="flex flex-col gap-2">
            <form.AppField
              name="estimatedDataSubjects"
              validators={{ onSubmit: generalInformationSchema.shape.estimatedDataSubjects }}
            >
              {(field) => (
                <field.TextField
                  label="Estimated Number of Data Subjects"
                  type="number"
                  min={0}
                  step={1}
                  placeholder="e.g. 25000"
                  required
                />
              )}
            </form.AppField>

            <form.Subscribe selector={(s) => s.values.estimatedDataSubjects}>
              {(count) =>
                isLargeScaleProcessing(count) && (
                  <p role="status" className="text-sm font-medium text-warning">
                    Large-scale processing flagged ({LARGE_SCALE_THRESHOLD.toLocaleString()}+ data
                    subjects). A full PIA is mandatory.
                  </p>
                )
              }
            </form.Subscribe>
          </div>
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