import { Button } from '@/components/ui'
import { ShieldAlert } from 'lucide-react'

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

interface MandatoryPiaBannerProps {
  reasons: string[]
  onReview?: () => void
}

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const MandatoryPIABanner = ({ 
  reasons, 
  onReview 
}: MandatoryPiaBannerProps) => {
  
  if (reasons.length === 0) return null

  return (
    <div className="sticky top-0 z-20 rounded-md bg-surface shadow-sm">
      <section
        role="status"
        aria-labelledby="mandatory-pia-title"
        className="flex flex-col gap-3 rounded-md border border-alert-warning-border bg-alert-warning-bg px-4 py-3 sm:flex-row sm:items-center"
      >
        <ShieldAlert className="hidden size-6 shrink-0 text-warning sm:block" aria-hidden="true" />

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h2 id="mandatory-pia-title" className="text-base font-semibold text-text-primary">
            Mandatory PIA Required
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-text-secondary">Because of</span>
            <ul className="contents">
              {reasons.map((reason) => (
                <li
                  key={reason}
                  className="rounded-full border border-alert-warning-border bg-warning-dim px-2 py-0.5 font-medium text-alert-warning-text"
                >
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {onReview && (
          <Button
            variant='text'
            onClick={onReview}
            label='Review Screening'
          />
        )}
      </section>
    </div>
  )
}

export default MandatoryPIABanner;