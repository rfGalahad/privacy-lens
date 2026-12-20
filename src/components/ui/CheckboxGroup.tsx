import { useFieldContext } from '@/lib/formContext'
import { InfoTooltip } from './InfoTooltip'

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type Option = {
  label: string
  value: string
  description?: string
  examples?: string[]
}

type CheckboxGroupProps = {
  label: string
  options: Option[]
  required?: boolean
  exclusiveValue?: string
}

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const CheckboxGroup = ({ 
  label,
  options,
  required,
  exclusiveValue,
}: CheckboxGroupProps) => {
  
  const field = useFieldContext<string[]>()
  const value = field.state.value ?? []
  const errors = field.state.meta.errors

  const toggle = (optionValue: string) => {
    let next: string[]
    if (value.includes(optionValue)) {
      next = value.filter((v) => v !== optionValue)
    } else if (exclusiveValue && optionValue === exclusiveValue) {
      next = [optionValue]
    } else {
      next = [...value.filter((v) => v !== exclusiveValue), optionValue]
    }
    field.handleChange(next)
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-text-primary">
        {label}
        {required && <span className="text-danger ml-1">*</span>}
      </span>

      <div className="flex flex-col gap-2">
        {options.map((option) => (
          <div key={option.value} className="relative flex items-center gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-text-secondary">
              <input
                type="checkbox"
                checked={value.includes(option.value)}
                onChange={() => toggle(option.value)}
                className="h-4 w-4 rounded-sm border-border accent-accent"
              />
              {option.label}
            </label>

            {(option.description || option.examples?.length) && (
              <InfoTooltip
                label={`More about ${option.label}`}
                description={option.description}
                examples={option.examples}
              />
            )}
          </div>
        ))}
      </div>

      {errors?.length > 0 && (
        <span className="text-sm text-danger">{errors[0]?.message ?? errors[0]}</span>
      )}
    </div>
  )
}