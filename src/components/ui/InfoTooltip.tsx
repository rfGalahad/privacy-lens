import { Info } from 'lucide-react'

import Tooltip from '@/components/ui/Tooltip' // adjust path

type InfoTooltipProps = {
  label: string // e.g. "More about Personal Information"
  description?: string
  examples?: string[]
}

export const InfoTooltip = ({ label, description, examples }: InfoTooltipProps) => {
  const exampleText = examples?.length ? examples.join(', ') : ''

  return (
    <Tooltip
      multiline
      content={
        <>
          {description && <span className="block">{description}</span>}
          {exampleText && (
            <span className="mt-1.5 block text-gray-300">
              <span className="font-semibold text-gray-50">Examples: </span>
              {exampleText}
            </span>
          )}
        </>
      }
    >
      <button
        type="button"
        className="rounded-full text-text-secondary hover:text-text-primary"
      >
        <Info className="h-4 w-4" aria-hidden />
        {/* Your Tooltip uses role="presentation", so screen readers need the content here */}
        <span className="sr-only">
          {label}. {description} {exampleText && `Examples: ${exampleText}.`}
        </span>
      </button>
    </Tooltip>
  )
}