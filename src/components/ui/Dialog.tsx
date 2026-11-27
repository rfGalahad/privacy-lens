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

export type DialogIconTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger";
export type DialogSize = "sm" | "md" | "lg" | "xl";

export interface DialogProps {
  /** Controls visibility. */
  open: boolean;
  /** Called on Escape, overlay click, or the close button. */
  onClose: () => void;
  /** Dialog heading. Also used as the accessible name. */
  title?: ReactNode;
  /** Short supporting text under the title. Used as the accessible description. */
  description?: ReactNode;
  /** Optional body content between the header and footer. */
  children?: ReactNode;
  /** Footer content, typically action buttons. Right-aligned row on desktop, full-width stack on mobile. */
  footer?: ReactNode;
  /** Max width. Default: "md". */
  size?: DialogSize;
  /**
   * Use "alertdialog" for confirmations that need an explicit response
   * (e.g. destructive actions). Default: "dialog".
   */
  role?: "dialog" | "alertdialog";
  /** Close when the overlay is clicked. Default: true. */
  closeOnOverlayClick?: boolean;
  /** Close when Escape is pressed. Default: true. */
  closeOnEscape?: boolean;
  /** Hide the built-in close button in the header. Default: false. */
  hideCloseButton?: boolean;
  /** Element to focus when the dialog opens. Defaults to the dialog itself. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Accessible name when no `title` is provided. */
  ariaLabel?: string;
  /** Extra classes for the dialog surface. */
  className?: string;
  /** Extra classes for the body. */
  bodyClassName?: string;
}

const ANIMATION_MS = 200;

const SIZE_CLASS: Record<DialogSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-2xl",
};

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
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
  // `mounted` keeps the dialog in the DOM while it animates out.
  const [mounted, setMounted] = useState(open);
  // `entered` flips true a couple of frames after opening so the
  // browser paints the starting state before the transition begins.
  const [entered, setEntered] = useState(false);

  // Mount synchronously during render when opening (supported
  // "adjust state while rendering" pattern, not an effect).
  if (open && !mounted) setMounted(true);

  // Derived — closing starts the exit transition immediately.
  const visible = open && entered;

  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  /* ── Enter transition: state is only set inside rAF callbacks ── */
  useEffect(() => {
    if (!open) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      setEntered(false); // reset for the next open
    };
  }, [open]);

  /* ── Exit: unmount after the transition finishes ─────────── */
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => setMounted(false), ANIMATION_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  /* ── Focus management ────────────────────────────────────── */
  useEffect(() => {
    if (!open || !mounted) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const target = initialFocusRef?.current ?? dialogRef.current;
    const id = window.setTimeout(() => target?.focus({ preventScroll: true }), 0);

    return () => {
      window.clearTimeout(id);
      previouslyFocused.current?.focus?.({ preventScroll: true });
    };
    // Only re-run when opening/closing, not on every re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted]);

  /* ── Lock page scroll while mounted ──────────────────────── */
  useEffect(() => {
    if (!mounted) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mounted]);

  /* ── Escape key ──────────────────────────────────────────── */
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

  /* ── Focus trap ──────────────────────────────────────────── */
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
  // With no header to host it, the close button floats in the top-right corner.
  const floatingClose = !hideCloseButton && !hasHeaderText;

  const closeButton = (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close dialog"
      className={[
        "grid size-9 shrink-0 cursor-pointer place-items-center rounded-md",
        "text-text-secondary transition-colors",
        "hover:bg-hover hover:text-text-primary",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
        floatingClose ? "absolute right-3 top-3 z-10" : "-mr-2",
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
    // Bottom sheet on small screens, centered modal from `sm` up.
    <div className="fixed inset-0 z-60 flex items-end justify-center sm:items-center sm:p-4">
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

      {/* Dialog */}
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
          "relative flex w-full max-h-[calc(100dvh-1rem)] flex-col overflow-hidden sm:max-h-[calc(100dvh-2rem)]",
          "rounded-t-xl border border-border bg-surface-3 text-text-primary outline-none sm:rounded-md",
          "max-sm:border-x-0 max-sm:border-b-0",
          "shadow-[0_24px_64px_-16px_rgba(0,0,0,0.55)]",
          SIZE_CLASS[size],
          "transition ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          visible
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-6 opacity-0 sm:translate-y-0 sm:scale-95",
          className,
        ].join(" ")}
        style={{ transitionDuration: `${ANIMATION_MS}ms` }}
      >
        {floatingClose && closeButton}

        {/* Header */}
        {hasHeaderText && (
          <header
            className={[
              "flex shrink-0 items-start gap-3.5 px-6 pt-5",
              hasBody ? "border-b border-border pb-4" : "pb-5",
            ].join(" ")}
          >
            <div className="min-w-0 flex-1">
              {title && (
                // leading-9 matches the badge and close button height so all three share a baseline row.
                <h2
                  id={titleId}
                  className="text-balance text-xl font-semibold leading-9 text-text-primary"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p
                  id={descriptionId}
                  className={[
                    "mt-2 text-pretty text-sm leading-relaxed text-text-secondary",
                    title ? "-mt-0.5" : "pt-1.5",
                  ].join(" ")}
                >
                  {description}
                </p>
              )}
            </div>

            {!hideCloseButton && closeButton}
          </header>
        )}

        {/* Body */}
        {hasBody && (
          <div
            className={[
              "min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 text-sm leading-relaxed text-text-secondary",
              hasHeaderText ? "pt-5" : floatingClose ? "pt-12" : "pt-6",
              hasFooter ? "pb-5" : "pb-6",
              bodyClassName,
            ].join(" ")}
          >
            {children}
          </div>
        )}

        {/* Footer: stacked full-width buttons on mobile, right-aligned row on desktop */}
        {hasFooter && (
          <footer
            className={[
              "flex shrink-0 flex-col-reverse gap-2 px-6 pt-4",
              "pb-[max(1rem,env(safe-area-inset-bottom))]",
              "border-t border-border bg-surface-2",
              "max-sm:[&>*]:w-full",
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