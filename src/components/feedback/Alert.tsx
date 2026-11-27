import type { ReactNode } from "react";
import {
  Info,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  X,
  type LucideIcon,
} from "lucide-react";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type AlertVariant = "info" | "success" | "warning" | "error" | "neutral";

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children?: ReactNode;
  /** Override the default icon for the variant. Pass `null` to hide it. */
  icon?: LucideIcon | null;
  /** Renders a close button when provided. */
  onDismiss?: () => void;
  className?: string;
}

//-----------------------------------------------------------
// VARIANT STYLES
// Full class names are written out so Tailwind can detect them.
//-----------------------------------------------------------

const VARIANTS: Record<
  AlertVariant,
  { container: string; icon: string; title: string; Icon: LucideIcon }
> = {
  info: {
    container: "border-alert-info-border bg-alert-info-bg",
    icon: "text-alert-info-text",
    title: "text-alert-info-text",
    Icon: Info,
  },
  success: {
    container: "border-alert-success-border bg-alert-success-bg",
    icon: "text-alert-success-text",
    title: "text-alert-success-text",
    Icon: CheckCircle2,
  },
  warning: {
    container: "border-alert-warning-border bg-alert-warning-bg",
    icon: "text-alert-warning-text",
    title: "text-alert-warning-text",
    Icon: AlertTriangle,
  },
  error: {
    container: "border-alert-error-border bg-alert-error-bg",
    icon: "text-alert-error-text",
    title: "text-alert-error-text",
    Icon: XCircle,
  },
  neutral: {
    container: "border-border bg-surface-2",
    icon: "text-text-muted",
    title: "text-text-primary",
    Icon: Info,
  },
};

//-----------------------------------------------------------
// ALERT
//-----------------------------------------------------------

export default function Alert({
  variant = "info",
  title,
  children,
  icon,
  onDismiss,
  className = "",
}: AlertProps) {
  const styles = VARIANTS[variant];
  const Icon = icon === undefined ? styles.Icon : icon;
  const isUrgent = variant === "error" || variant === "warning";

  return (
    <div
      role={isUrgent ? "alert" : "status"}
      className={`flex gap-3 rounded-md border p-4 text-sm ${styles.container} ${className}`}
    >
      {Icon && (
        <Icon
          className={`mt-0.5 size-4 shrink-0 ${styles.icon}`}
          strokeWidth={2}
          aria-hidden="true"
        />
      )}

      <div className="min-w-0 flex-1">
        {title && (
          <p className={`font-semibold leading-snug ${styles.title}`}>{title}</p>
        )}
        {children && (
          <div className={`text-text-primary/80 ${title ? "mt-1" : ""}`}>
            {children}
          </div>
        )}
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="-m-1 flex size-6 shrink-0 items-center justify-center rounded-sm text-text-muted transition hover:bg-hover hover:text-text-primary"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}