import type { ComponentType, SVGProps } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type ButtonVariant = "filled" | "outlined" | "text";
export type ButtonSize = "sm" | "md" | "lg";
type QuietColor = "muted" | "danger";
export type ButtonColor = "primary" | "accent" | QuietColor;

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export interface ButtonBaseProps {
  label: string;
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  type?: "button" | "submit" | "reset";
  prefixIcon?: IconComponent;
  suffixIcon?: IconComponent;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  onClick?: () => void;
  className?: string;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
}

type ActionButtonProps = ButtonBaseProps & {
  to?: undefined;
  type?: "button" | "submit" | "reset";
  form?: string;
};

/** Renders a router <Link> styled as a button. */
type LinkButtonProps = ButtonBaseProps & {
  to: string;
  type?: undefined;
  form?: undefined;
};

export type ButtonProps = ActionButtonProps | LinkButtonProps;

//-----------------------------------------------------------
// STYLES
//-----------------------------------------------------------

const quietText =
  "bg-transparent border border-transparent text-(--color-text-muted) active:opacity-60 disabled:opacity-40";
const mutedText = `${quietText} hover:text-(--color-text-primary) focus-visible:text-(--color-text-primary)`;

const dangerFilled =
  "bg-red-500 text-white border border-red-500 hover:opacity-90 active:opacity-80 disabled:opacity-40";

const dangerOutlined =
  "bg-transparent text-(--color-danger) border border-(--color-danger)/60 hover:bg-(--color-danger)/10 hover:border-(--color-danger) active:bg-(--color-danger)/20 disabled:opacity-40";

const dangerTextOnly =
  "bg-transparent border border-transparent text-(--color-danger) hover:underline underline-offset-4 active:opacity-60 disabled:opacity-40 disabled:no-underline";

const sizeStyles: Record<ButtonSize, string> = {
  sm: "text-sm px-3 py-1.5 gap-1.5 rounded-(--radius-sm)",
  md: "text-sm px-4 py-2.5 gap-2 rounded-(--radius-sm)",
  lg: "text-base px-5 py-3 gap-2.5 rounded-(--radius-sm)",
};

const textSizeStyles: Record<ButtonSize, string> = {
  sm: "text-sm px-1 py-1 gap-1.5",
  md: "text-sm px-1 py-1.5 gap-2",
  lg: "text-base px-1 py-2 gap-2.5",
};

const iconSizeStyles: Record<ButtonSize, string> = {
  sm: "w-4 h-4",
  md: "w-4 h-4",
  lg: "w-5 h-5",
};

const colorStyles: Record<ButtonVariant, Record<ButtonColor, string>> = {
  filled: {
    primary:
      "bg-(--color-text-primary) text-(--color-bg) border border-(--color-text-primary) hover:opacity-90 active:opacity-80 disabled:opacity-40",
    accent:
      "bg-(--color-accent) text-[#020d1c] border border-(--color-accent) hover:bg-(--color-accent-hover) hover:border-(--color-accent-hover) active:opacity-90 disabled:opacity-40",
    muted: mutedText,
    danger: dangerFilled,
  },
  outlined: {
    primary:
      "bg-transparent text-(--color-text-primary) border border-(--color-text-primary)/40 hover:bg-(--color-text-primary)/10 hover:border-(--color-text-primary)/70 active:bg-(--color-text-primary)/20 disabled:opacity-40",
    accent:
      "bg-transparent text-(--color-accent) border border-(--color-accent)/60 hover:bg-(--color-accent-dim) hover:border-(--color-accent) active:bg-(--color-accent-dim) disabled:opacity-40",
    muted: mutedText,
    danger: dangerOutlined,
  },
  text: {
    primary:
      "bg-transparent border border-transparent text-(--color-text-primary) hover:underline underline-offset-4 active:opacity-60 disabled:opacity-40 disabled:no-underline",
    accent:
      "bg-transparent border border-transparent text-(--color-accent) hover:underline underline-offset-4 active:opacity-60 disabled:opacity-40 disabled:no-underline",
    muted: mutedText,
    danger: dangerTextOnly,

  },
};

//-----------------------------------------------------------
// MAIN COMPONENT
//-----------------------------------------------------------

export const Button = ({
  label,
  variant = "filled",
  color = "primary",
  size = "md",
  type = "button",
  form,
  to,
  prefixIcon: PrefixIcon,
  suffixIcon: SuffixIcon,
  loading = false,
  disabled = false,
  fullWidth = false,
  onClick,
  className = "",
  "aria-label": ariaLabel,
  "aria-pressed": ariaPressed,
}: ButtonProps) => {

  const isDisabled = disabled || loading;
  const iconSize = iconSizeStyles[size];
  const isQuiet = variant === "text" && (color === "muted" || color === "danger");
  const canAnimate = !isDisabled;

  const focusRing =
    color === "accent"
      ? "focus-visible:ring-(--color-accent)"
      : "focus-visible:ring-(--color-text-primary)";

  const classes = [
    fullWidth ? "flex w-full" : "inline-flex",
    "group items-center justify-center font-medium",
    "font-(--font-body)",
    // transition-colors only animates color; add transform, shadow and opacity
    "transition-[color,background-color,border-color,opacity,transform,box-shadow] duration-(--transition) ease-out",
    "motion-reduce:transition-none motion-reduce:transform-none",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
    focusRing,
    "cursor-pointer disabled:cursor-not-allowed",
    variant === "text" ? textSizeStyles[size] : sizeStyles[size],
    colorStyles[variant][color],
    // Press feedback for every variant, hover lift only where there's a box
    canAnimate && "active:scale-[0.97]",
    canAnimate && variant !== "text" && "hover:-translate-y-px hover:shadow-sm active:translate-y-0 active:shadow-none",
    to !== undefined && isDisabled && "pointer-events-none opacity-40",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {loading ? (
        <Loader2 className={`${iconSize} animate-spin`} aria-hidden="true" />
      ) : (
        PrefixIcon && (
          <PrefixIcon
            className={`${iconSize} transition-transform duration-(--transition) group-hover:scale-110 motion-reduce:transform-none`}
            aria-hidden="true"
          />
        )
      )}

      <span className={isQuiet ? "font-medium" : "font-bold"}>
        {loading ? "Loading…" : label}
      </span>

      {!loading && SuffixIcon && (
        <SuffixIcon
          className={`${iconSize} transition-transform duration-(--transition) group-hover:translate-x-0.5 motion-reduce:transform-none`}
          aria-hidden="true"
        />
      )}
    </>
  );

  if (to !== undefined) {
    return (
      <Link
        to={to}
        className={classes}
        aria-label={ariaLabel}
        aria-disabled={isDisabled || undefined}
        aria-busy={loading}
        tabIndex={isDisabled ? -1 : undefined}
        onClick={(e) => {
          if (isDisabled) {
            e.preventDefault();
            return;
          }
          onClick?.();
        }}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      form={form}
      onClick={onClick}
      disabled={isDisabled}
      aria-busy={loading}
      className={classes}
      aria-label={ariaLabel} 
      aria-pressed={ariaPressed}
    >
      {content}
    </button>
  );
};

export default Button;