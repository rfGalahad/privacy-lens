import type { ComponentType, SVGProps } from "react";
import { Link } from "react-router-dom";
import { Tooltip, type TooltipSide } from "./Tooltip";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type IconButtonSize = "sm" | "md";
export type IconButtonVariant = "outline" | "ghost" | "solid" | "danger";
export type IconButtonTooltipSide = TooltipSide;

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export interface IconButtonProps {
  icon: IconComponent;
  label: string; // aria-label, required since there's no visible text
  /** Visual style. Default: "outline" */
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  badge?: number;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  /** Renders a router link instead of a button. */
  to?: string;
  /** Tooltip text. Defaults to `label`. Pass `false` to disable. */
  tooltip?: string | false;
  tooltipSide?: IconButtonTooltipSide;
  className?: string;
}

//-----------------------------------------------------------
// STYLES
//-----------------------------------------------------------

const sizeStyles: Record<IconButtonSize, string> = {
  sm: "w-8 h-8 rounded-(--radius-sm)",
  md: "w-9 h-9 rounded-(--radius-sm)",
};

const iconSizeStyles: Record<IconButtonSize, string> = {
  sm: "w-4 h-4",
  md: "w-[18px] h-[18px]",
};

/** Every variant keeps a 1px border (transparent when unused) so sizes match. */
const variantStyles: Record<IconButtonVariant, string> = {
  outline: [
    "border-border bg-transparent text-text-secondary",
    "hover:bg-surface-2 hover:text-text-primary hover:border-border-2 hover:shadow-sm",
    "disabled:hover:border-border",
  ].join(" "),
  ghost: [
    "border-transparent bg-transparent text-text-secondary",
    "hover:bg-surface-2 hover:text-text-primary",
  ].join(" "),
  solid: [
    "border-transparent bg-accent text-[#020d1c]",
    "hover:bg-accent-hover hover:shadow-sm",
  ].join(" "),
  danger: [
    "border-transparent bg-transparent text-text-secondary",
    "hover:bg-error-dim hover:text-error",
  ].join(" "),
};

const activeStyles: Record<IconButtonVariant, string> = {
  outline: "bg-surface-2 text-text-primary",
  ghost: "bg-surface-2 text-text-primary",
  solid: "bg-accent-hover",
  danger: "bg-error-dim text-error",
};

//-----------------------------------------------------------
// MAIN COMPONENT
//-----------------------------------------------------------

export const IconButton = ({
  icon: Icon,
  label,
  variant = "outline",
  size = "md",
  badge,
  active = false,
  disabled = false,
  onClick,
  to,
  tooltip,
  tooltipSide = "top",
  className = "",
}: IconButtonProps) => {
  const tooltipText = tooltip === false ? null : (tooltip ?? label);

  const classes = [
    "group/btn relative inline-flex items-center justify-center border",
    "cursor-pointer transition-all duration-(--transition)",
    "hover:-translate-y-0.5",
    "active:translate-y-0 active:scale-95 active:shadow-none",
    "motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:active:transform-none",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-text-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
    "disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none",
    variantStyles[variant],
    active ? activeStyles[variant] : "",
    sizeStyles[size],
    className,
  ].join(" ");

  const content = (
    <>
      <Icon
        className={[
          iconSizeStyles[size],
          "transition-transform duration-(--transition) group-hover/btn:scale-110",
          "motion-reduce:transition-none motion-reduce:group-hover/btn:scale-100",
        ].join(" ")}
        aria-hidden="true"
      />

      {typeof badge === "number" && badge > 0 && (
        <span className="absolute top-0.75 right-0.75 min-w-4 h-4 px-0.75 rounded-full bg-red-600 border-[1.5px] border-surface text-bg text-[10px] font-bold leading-none flex items-center justify-center">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </>
  );

  const control = to ? (
    <Link to={to} aria-label={label} className={classes}>
      {content}
    </Link>
  ) : (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={classes}
    >
      {content}
    </button>
  );

  if (!tooltipText) return control;

  return (
    <Tooltip content={tooltipText} side={tooltipSide}>
      {control}
    </Tooltip>
  );
};

export default IconButton;