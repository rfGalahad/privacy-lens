type Rating = 'low' | 'medium' | 'high'

const RATING_STYLES: Record<Rating, { badge: string; dot: string }> = {
  low: {
    badge: 'bg-alert-success-bg text-alert-success-text border-alert-success-border',
    dot: 'bg-alert-success-text',
  },
  medium: {
    badge: 'bg-alert-warning-bg text-alert-warning-text border-alert-warning-border',
    dot: 'bg-alert-warning-text',
  },
  high: {
    badge: 'bg-alert-error-bg text-alert-error-text border-alert-error-border',
    dot: 'bg-alert-error-text',
  },
}

interface RatingBadgeProps {
  value: Rating
  /** Optional caption shown above the badge. */
  label?: string
  className?: string
}

export const Badge = ({ 
  label, 
  value, 
  className = '' 
}: RatingBadgeProps
) => {
  
  const styles = RATING_STYLES[value]

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <span className="text-xs font-medium text-text-secondary">{label}</span>
      )}
      <span
        className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold uppercase leading-none tracking-wide ${styles.badge}`}
      >
        <span
          className={`size-1.5 rounded-full ${styles.dot}`}
          aria-hidden="true"
        />
        {value}
      </span>
    </div>
  )
}