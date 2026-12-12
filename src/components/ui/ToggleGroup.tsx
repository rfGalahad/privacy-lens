import type { ReactNode } from "react";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export interface ToggleGroupOption<T extends string> {
  value: T;
  label?: string;
  icon?: ReactNode;
  ariaLabel?: string;
}

export interface ToggleGroupProps<T extends string> {
  options: ToggleGroupOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  labelledBy?: string;
  className?: string;
}

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export function ToggleGroup<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  labelledBy,
  className = "",
}: ToggleGroupProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={labelledBy ? undefined : ariaLabel}
      aria-labelledby={labelledBy}
      className={`inline-flex h-9 items-center gap-0.5 rounded-sm border border-border p-0.5 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={opt.label ? undefined : opt.ariaLabel}
            onClick={() => onChange(opt.value)}
            className={`
              inline-flex h-8 items-center justify-center gap-2 rounded-sm
              font-body text-sm font-medium cursor-pointer transition
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
              ${opt.label ? "flex-1 px-3" : "w-8"}
              ${
                active
                  ? "bg-selected text-selected-text font-semibold"
                  : "text-text-secondary hover:bg-surface-2 hover:text-text-primary"
              }
            `}
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default ToggleGroup;