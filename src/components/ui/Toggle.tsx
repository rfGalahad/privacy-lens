import { useId } from 'react';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type ToggleSize = 'sm' | 'md';

type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: ToggleSize;
  className?: string;
  /** Required for accessibility when no visible `label` is given */
  'aria-label'?: string;
};

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const sizeStyles: Record<ToggleSize, { track: string; thumb: string; on: string }> = {
  sm: { track: 'h-5 w-9', thumb: 'size-4', on: 'translate-x-4' },
  md: { track: 'h-6 w-11', thumb: 'size-5', on: 'translate-x-5' },
};

//-----------------------------------------------------------
// TOGGLE
//-----------------------------------------------------------

export const Toggle = ({
  checked,
  onChange,
  label,
  description,
  disabled,
  size = 'md',
  className,
  'aria-label': ariaLabel,
}: ToggleProps) => {
  
  const id = useId();
  const descriptionId = description ? `${id}-description` : undefined;
  const s = sizeStyles[size];

  return (
    <div className={['flex items-center justify-between gap-4', className ?? ''].join(' ')}>
      {(label || description) && (
        <div className="flex min-w-0 flex-col gap-0.5">
          {label && (
            <label
              htmlFor={id}
              className={[
                'text-sm font-medium text-text-primary',
                disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
              ].join(' ')}
            >
              {label}
            </label>
          )}
          {description && (
            <p id={descriptionId} className="text-[0.78rem] text-(--color-text-muted,#888)">
              {description}
            </p>
          )}
        </div>
      )}

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ? undefined : ariaLabel}
        aria-describedby={descriptionId}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={[
          'relative inline-flex shrink-0 items-center rounded-full border border-transparent',
          'cursor-pointer outline-none',
          'transition-colors duration-(--transition)',
          'focus-visible:shadow-[0_0_0_3px_var(--color-field-text)]/15',
          'disabled:cursor-not-allowed disabled:opacity-60',
          checked ? 'bg-text-primary' : 'bg-border',
          s.track,
        ].join(' ')}
      >
        <span
          aria-hidden="true"
          className={[
            'pointer-events-none absolute left-0.5 rounded-full bg-white shadow-sm',
            'transition-transform duration-(--transition)',
            s.thumb,
            checked ? s.on : 'translate-x-0',
          ].join(' ')}
        />
      </button>
    </div>
  );
};

export default Toggle;