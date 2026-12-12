import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type DialogIconTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger";
// CHANGED: added "2xl" (720px, matches the reference design)
export type DialogSize = "sm" | "md" | "lg" | "xl" | "2xl";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** NEW: icon shown to the left of the title */
  icon?: ReactNode;
  /** NEW: actions rendered in the header, just before the close button */
  headerActions?: ReactNode;
  /** NEW: tall dialog with an edge-to-edge body (previews, iframes). Full-screen on phones. */
  fill?: boolean;
  size?: DialogSize;
  role?: "dialog" | "alertdialog";
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  hideCloseButton?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  ariaLabel?: string;
  className?: string;
  bodyClassName?: string;
}

//-----------------------------------------------------------
// STYLES
//-----------------------------------------------------------

const ANIMATION_MS = 200;

const SIZE_CLASS: Record<DialogSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-2xl",
  "2xl": "sm:max-w-[720px]",
};

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  icon,
  headerActions,
  fill = false,
  size = "md",
  role = "dialog",
  closeOnOverlayClick = true,
  closeOnEscape = true,
  hideCloseButton = false,
  initialFocusRef,
  ariaLabel,
  className = "",
  bodyClassName = "",
}: DialogProps) {
  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);

  if (open && !mounted) setMounted(true);

  const visible = open && entered;

  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  /* ── Enter transition ── */
  useEffect(() => {
    if (!open) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      setEntered(false);
    };
  }, [open]);

  /* ── Exit: unmount after the transition ── */
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => setMounted(false), ANIMATION_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  /* ── Focus management ── */
  useEffect(() => {
    if (!open || !mounted) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const target = initialFocusRef?.current ?? dialogRef.current;
    const id = window.setTimeout(() => target?.focus({ preventScroll: true }), 0);

    return () => {
      window.clearTimeout(id);
      previouslyFocused.current?.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted]);

  /* ── Lock page scroll ── */
  useEffect(() => {
    if (!mounted) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mounted]);

  /* ── Escape key ── */
  useEffect(() => {
    if (!open || !closeOnEscape) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closeOnEscape, onClose]);

  /* ── Focus trap ── */
  const handleKeyDown = useCallback((e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !dialogRef.current) return;

    const items = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
    ).filter((el) => el.offsetParent !== null);

    if (items.length === 0) {
      e.preventDefault();
      dialogRef.current.focus();
      return;
    }

    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;

    if (e.shiftKey && (active === first || active === dialogRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  if (!mounted || typeof document === "undefined") return null;

  const hasHeaderText = Boolean(title || description);
  const hasBody = Boolean(children);
  const hasFooter = Boolean(footer);
  const floatingClose = !hideCloseButton && !hasHeaderText;

  // CHANGED: compact close button (p-1, 18px icon) like the reference
  const closeButton = (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close dialog"
      className={[
        "grid shrink-0 cursor-pointer place-items-center rounded-md p-1",
        "text-text-secondary transition-colors",
        "hover:bg-hover hover:text-text-primary",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
        floatingClose ? "absolute right-3 top-3 z-10" : "",
      ].join(" ")}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </button>
  );

  return createPortal(
    <div
      className={[
        "fixed inset-0 z-60 flex justify-center",
        // CHANGED: fill mode is centered with 16px margin, edge-to-edge on phones
        fill
          ? "items-center p-4 max-[480px]:p-0"
          : "items-end sm:items-center sm:p-4",
      ].join(" ")}
    >
      {/* Overlay */}
      <div
        aria-hidden="true"
        onClick={closeOnOverlayClick ? onClose : undefined}
        className={[
          "absolute inset-0 bg-black/60 backdrop-blur-sm",
          "transition-opacity ease-out motion-reduce:transition-none",
          visible ? "opacity-100" : "opacity-0",
        ].join(" ")}
        style={{ transitionDuration: `${ANIMATION_MS}ms` }}
      />

      {/* DIALOG */}
      <div
        ref={dialogRef}
        role={role}
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : ariaLabel}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        data-state={visible ? "open" : "closed"}
        className={[
          "relative flex w-full flex-col overflow-hidden",
          fill
            ? [
                "h-[90vh] max-h-225 rounded-md border border-border",
                "max-[480px]:h-dvh max-[480px]:max-h-dvh max-[480px]:max-w-full",
                "max-[480px]:rounded-none max-[480px]:border-0",
              ].join(" ")
            : [
                "max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)]",
                "rounded-t-md border border-border sm:rounded-md",
                "max-sm:border-x-0 max-sm:border-b-0",
              ].join(" "),
          "bg-surface-3 text-text-primary outline-none",
          "shadow-[0_24px_60px_rgba(0,0,0,0.5)]",
          SIZE_CLASS[size],
          "transition ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          visible
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-6 opacity-0 sm:translate-y-3",
          className,
        ].join(" ")}
        style={{ transitionDuration: `${ANIMATION_MS}ms` }}
      >
        {floatingClose && closeButton}

        {/* HEADER */}
        {hasHeaderText && (
          <header
            className={[
              "flex shrink-0 items-center justify-between gap-3 px-5 py-4",
              "bg-surface-2 border-b border-border-2",
            ].join(" ")}
          >
            <div className="flex min-w-0 items-center gap-2">
              {icon && (
                <span
                  aria-hidden="true"
                  className="grid shrink-0 place-items-center text-text-primary [&>svg]:size-4.5"
                >
                  {icon}
                </span>
              )}
              <div className="min-w-0">
                {title && (
                  <h2
                    id={titleId}
                    className="truncate text-sm font-semibold text-text-primary"
                  >
                    {title}
                  </h2>
                )}
                {description && (
                  <p
                    id={descriptionId}
                    className="truncate text-xs text-text-secondary"
                  >
                    {description}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              {headerActions}
              {!hideCloseButton && closeButton}
            </div>
          </header>
        )}

        {/* BODY */}
        {hasBody && (
          <div
            className={[
              fill
                ? "min-h-0 flex-1 overflow-hidden bg-surface-2"
                : [
                    "min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 text-sm leading-relaxed text-text-secondary",
                    hasHeaderText ? "pt-5" : floatingClose ? "pt-12" : "pt-6",
                    hasFooter ? "pb-5" : "pb-6",
                  ].join(" "),
              bodyClassName,
            ].join(" ")}
          >
            {children}
          </div>
        )}

        {/* FOOTER */}
        {hasFooter && (
          <footer
            className={[
              "flex shrink-0 flex-col-reverse gap-2 px-6 pt-4",
              "pb-[max(1rem,env(safe-area-inset-bottom))]",
              "border-t border-border-2 bg-surface-2",
              "max-sm:*:w-full",
              "sm:flex-row sm:items-center sm:justify-end sm:gap-3",
            ].join(" ")}
          >
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default Dialog;