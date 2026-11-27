import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type BadgeVariant = "solid" | "soft" | "outline" | "plain";
export type BadgeColor =
  | "neutral"
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info";
export type BadgeSize = "sm" | "md" | "lg";
export type BadgeShape = "pill" | "rounded";

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  /** Visual style. Default: "soft" */
  variant?: BadgeVariant;
  /** Semantic color. Default: "neutral" */
  color?: BadgeColor;
  /** Default: "md" */
  size?: BadgeSize;
  /** Fully rounded or slightly rounded corners. Default: "pill" */
  shape?: BadgeShape;
  /** Show a small status dot before the label. */
  dot?: boolean;
  /** Pulse animation on the dot (e.g. for "live" status). Requires `dot`. */
  pulse?: boolean;
  /** Icon rendered before the label. Ignored when `dot` is set. */
  leftIcon?: ReactNode;
  /** Icon rendered after the label. */
  rightIcon?: ReactNode;
  /** When provided, a remove (×) button is shown. */
  onRemove?: () => void;
  /** Accessible label for the remove button. Default: "Remove" */
  removeLabel?: string;
}

/* -------------------------------------------------------------------------- */
/*  Style maps                                                                */
/*  Tailwind needs complete class names at build time, so no string           */
/*  interpolation (e.g. `bg-${color}-50`) — every class is written out.       */
/* -------------------------------------------------------------------------- */

const base =
  "inline-flex items-center whitespace-nowrap font-medium leading-none select-none";

const sizes: Record<
  BadgeSize,
  { root: string; pad: string; icon: string; dot: string }
> = {
  sm: {
    root: "gap-1 text-xs",
    pad: "px-2 py-0.5",
    icon: "[&>svg]:size-3",
    dot: "size-1.5",
  },
  md: {
    root: "gap-1.5 text-xs",
    pad: "px-2.5 py-1",
    icon: "[&>svg]:size-3.5",
    dot: "size-1.5",
  },
  lg: {
    root: "gap-1.5 text-sm",
    pad: "px-3 py-1.5",
    icon: "[&>svg]:size-4",
    dot: "size-2",
  },
};

const shapes: Record<BadgeShape, string> = {
  pill: "rounded-full",
  rounded: "rounded-md",
};

/*
 * Colors come from the app's theme tokens (see index.css), which already
 * switch with [data-theme]. Do NOT use Tailwind `dark:` here: it follows the
 * OS preference, not the app's theme attribute.
 *
 * Solid fills use `text-bg` so the label contrasts with the fill in both themes.
 */
const styles: Record<BadgeVariant, Record<BadgeColor, string>> = {
  solid: {
    neutral: "bg-text-primary text-bg",
    brand: "bg-accent text-[#020d1c]",
    success: "bg-success text-bg",
    warning: "bg-warning text-bg",
    danger: "bg-error text-bg",
    info: "bg-alert-info-text text-bg",
  },
  soft: {
    neutral: "bg-surface-2 text-text-secondary ring-1 ring-inset ring-border",
    brand: "bg-accent-dim text-text-primary ring-1 ring-inset ring-accent/40",
    success:
      "bg-alert-success-bg text-alert-success-text ring-1 ring-inset ring-alert-success-border",
    warning:
      "bg-alert-warning-bg text-alert-warning-text ring-1 ring-inset ring-alert-warning-border",
    danger:
      "bg-alert-error-bg text-alert-error-text ring-1 ring-inset ring-alert-error-border",
    info: "bg-alert-info-bg text-alert-info-text ring-1 ring-inset ring-alert-info-border",
  },
  outline: {
    neutral: "bg-transparent text-text-secondary ring-1 ring-inset ring-border",
    brand: "bg-transparent text-text-primary ring-1 ring-inset ring-accent",
    success:
      "bg-transparent text-alert-success-text ring-1 ring-inset ring-alert-success-border",
    warning:
      "bg-transparent text-alert-warning-text ring-1 ring-inset ring-alert-warning-border",
    danger:
      "bg-transparent text-alert-error-text ring-1 ring-inset ring-alert-error-border",
    info: "bg-transparent text-alert-info-text ring-1 ring-inset ring-alert-info-border",
  },
  // No fill, no border, no padding: just the dot (colored) and secondary text.
  // The color prop only affects the dot.
  plain: {
    neutral: "text-text-secondary",
    brand: "text-text-secondary",
    success: "text-text-secondary",
    warning: "text-text-secondary",
    danger: "text-text-secondary",
    info: "text-text-secondary",
  },
};

const statusDots: Record<BadgeColor, string> = {
  neutral: "bg-text-muted",
  brand: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-error",
  info: "bg-alert-info-text",
};

/** Dot color. Solid badges use a bg-tinted dot so it stays visible on the fill. */
const dotColors: Record<BadgeVariant, Record<BadgeColor, string>> = {
  solid: {
    neutral: "bg-bg/70",
    brand: "bg-[#020d1c]/70",
    success: "bg-bg/70",
    warning: "bg-bg/70",
    danger: "bg-bg/70",
    info: "bg-bg/70",
  },
  soft: statusDots,
  outline: statusDots,
  plain: statusDots,
};

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    variant = "soft",
    color = "neutral",
    size = "md",
    shape = "pill",
    dot = false,
    pulse = false,
    leftIcon,
    rightIcon,
    onRemove,
    removeLabel = "Remove",
    className,
    children,
    ...rest
  },
  ref,
) {
  const sizeStyle = sizes[size];

  return (
    <span
      ref={ref}
      className={cn(
        base,
        sizeStyle.root,
        variant !== "plain" && sizeStyle.pad,
        shapes[shape],
        styles[variant][color],
        className,
      )}
      {...rest}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn(
            "relative inline-flex shrink-0 rounded-full",
            sizeStyle.dot,
            dotColors[variant][color],
          )}
        >
          {pulse && (
            <span
              className={cn(
                "absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:animate-none",
                dotColors[variant][color],
              )}
            />
          )}
        </span>
      ) : (
        leftIcon && (
          <span
            aria-hidden="true"
            className={cn("inline-flex shrink-0 items-center", sizeStyle.icon)}
          >
            {leftIcon}
          </span>
        )
      )}

      {children}

      {rightIcon && (
        <span
          aria-hidden="true"
          className={cn("inline-flex shrink-0 items-center", sizeStyle.icon)}
        >
          {rightIcon}
        </span>
      )}

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel}
          className={cn(
            "-mr-1 inline-flex shrink-0 items-center justify-center rounded-full p-0.5",
            "opacity-70 transition-opacity hover:opacity-100",
            "focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
          )}
        >
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
            className="size-3"
          >
            <path d="M3 3l6 6M9 3L3 9" />
          </svg>
        </button>
      )}
    </span>
  );
});

export default Badge;

/* -------------------------------------------------------------------------- */
/*  Usage                                                                     */
/* -------------------------------------------------------------------------- */
/*
import { Badge } from "./Badge";
import { Check, Star } from "lucide-react";

// Basic
<Badge>Draft</Badge>

// Color + variant + size
<Badge color="success" variant="solid" size="lg">Paid</Badge>
<Badge color="danger" variant="outline" size="sm">Failed</Badge>

// Dot indicator (pulse for live status)
<Badge color="success" dot>Active</Badge>
<Badge color="danger" dot pulse>Live</Badge>

// Icons
<Badge color="brand" leftIcon={<Star />}>Featured</Badge>
<Badge color="success" variant="solid" rightIcon={<Check />}>Verified</Badge>

// Removable (e.g. filter tags)
<Badge color="info" onRemove={() => removeTag("design")}>design</Badge>

// Rounded corners instead of pill, custom classes, native props
<Badge shape="rounded" className="uppercase tracking-wide" title="Beta feature">Beta</Badge>
*/