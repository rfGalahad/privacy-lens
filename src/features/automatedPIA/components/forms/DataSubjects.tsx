import { Users } from 'lucide-react'
import { withForm } from '@/lib/form'

import { FormButtons } from '../FormButtons'
import { piaFormDefaultValues } from '../../schema/piaFormSchema'
import { DATA_SUBJECT_OPTIONS } from '../../constants/piaOptions'
import {
  dataSubjectsSchema,
  dataSubjectsFieldNames,
} from '../../schema/dataSubjectsSchema'
import SectionHeader from './SectionHeader'

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type DataSubjectsProps = {
  handleBack: () => void;
  handleNext: () => void;
  currentStep: number;
  totalSteps: number;
}

//-----------------------------------------------------------
// COMPONENTS
//-----------------------------------------------------------

export const DataSubjects = withForm({
  defaultValues: piaFormDefaultValues,
  props: {} as DataSubjectsProps,
  render: ({ form, handleBack, handleNext, currentStep, totalSteps }) => {

    const handleNextClick = async () => {
      await form.validateAllFields('submit')

      const hasStepErrors = dataSubjectsFieldNames.some(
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
          icon={Users}
          title="Data Subjects"
          step={{ current: currentStep, total: totalSteps }}
        />

        {/* FORM */}
        <div className='flex flex-col gap-4 px-4'>
          <form.AppField
            name="dataSubjects"
            validators={{
              onChange: dataSubjectsSchema.shape.dataSubjects,
            }}
          >
            {(field) => (
              <field.CheckboxGroup
                label="Who are the data subjects involved?"
                options={DATA_SUBJECT_OPTIONS}
                required
              />
            )}
          </form.AppField>

          <form.Subscribe selector={(state) => state.values.dataSubjects}>
            {(dataSubjects) =>
              dataSubjects?.includes('others') && (
                <form.AppField
                  name="dataSubjectsOtherSpecify"
                  validators={{
                    onChange: ({ value, fieldApi }) =>
                      fieldApi.form.getFieldValue('dataSubjects')?.includes('others') && !value
                        ? 'Please specify the other data subjects'
                        : undefined,
                  }}
                >
                  {(field) => (
                    <field.TextField label="Please specify" placeholder="Other data subjects" />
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
        />
      </div>
    )
  },
})