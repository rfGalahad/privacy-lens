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

export type SidePanelSide = "left" | "right";
export type SidePanelSize = "sm" | "md" | "lg" | "xl";

export interface SidePanelProps {
  /** Controls visibility. */
  open: boolean;
  /** Called on Escape, overlay click, or the close button. */
  onClose: () => void;
  /** Panel heading. Also used as the accessible name. */
  title?: ReactNode;
  /** Short supporting text under the title. */
  description?: ReactNode;
  /** Panel body. Scrolls independently of the header and footer. */
  children?: ReactNode;
  /** Sticky footer, typically action buttons. Laid out as a right-aligned row. */
  footer?: ReactNode;
  /** Edge the panel slides in from. Default: "right". */
  side?: SidePanelSide;
  /** Max width on larger screens. Always full width on mobile. Default: "md". */
  size?: SidePanelSize;
  /**
   * Modal panels show an overlay, trap focus and lock page scroll.
   * Non-modal panels leave the page interactive. Default: true.
   */
  modal?: boolean;
  /** Close when the overlay is clicked (modal only). Default: true. */
  closeOnOverlayClick?: boolean;
  /** Close when Escape is pressed. Default: true. */
  closeOnEscape?: boolean;
  /** Hide the built-in close button in the header. Default: false. */
  hideCloseButton?: boolean;
  /** Element to focus when the panel opens. Defaults to the panel itself. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Accessible name when no `title` is provided. */
  ariaLabel?: string;
  /** Extra classes for the panel surface. */
  className?: string;
  /** Extra classes for the scrollable body. */
  bodyClassName?: string;
}

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const ANIMATION_MS = 250;

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const SIZE_CLASS: Record<SidePanelSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-xl",
  xl: "sm:max-w-3xl",
};

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export function SidePanel({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  side = "right",
  size = "md",
  modal = true,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  hideCloseButton = false,
  initialFocusRef,
  ariaLabel,
  className = "",
  bodyClassName = "",
}: SidePanelProps) {

  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);

  if (open && !mounted) setMounted(true);

  // Derived — no state, so closing starts the exit transition immediately.
  const visible = open && entered;
  const panelRef = useRef<HTMLDivElement>(null);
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

  /* ── Exit: unmount after the slide-out finishes ──────────── */
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => setMounted(false), ANIMATION_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  /* ── Focus management ────────────────────────────────────── */
  useEffect(() => {
    if (!open || !mounted) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const target = initialFocusRef?.current ?? panelRef.current;
    // Wait a tick so the panel is in the DOM and focusable.
    const id = window.setTimeout(() => target?.focus({ preventScroll: true }), 0);

    return () => {
      window.clearTimeout(id);
      previouslyFocused.current?.focus?.({ preventScroll: true });
    };
    // Only re-run when opening/closing, not on every re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted]);

  /* ── Lock page scroll while a modal panel is mounted ─────── */
  useEffect(() => {
    if (!mounted || !modal) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mounted, modal]);

  /* ── Escape key (works for modal and non-modal) ──────────── */
  useEffect(() => {
    if (!open || !closeOnEscape) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && panelRef.current?.contains(document.activeElement)) {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closeOnEscape, onClose]);

  /* ── Focus trap (modal only) ─────────────────────────────── */
  const handleKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (!modal || e.key !== "Tab" || !panelRef.current) return;

      const items = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => el.offsetParent !== null);

      if (items.length === 0) {
        e.preventDefault();
        panelRef.current.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [modal],
  );

  if (!mounted || typeof document === "undefined") return null;

  const isRight = side === "right";
  const hiddenTransform = isRight ? "translate-x-full" : "-translate-x-full";

  return createPortal(
    <div className="fixed inset-0 z-50 pointer-events-none">
      {/* Overlay */}
      {modal && (
        <div
          aria-hidden="true"
          onClick={closeOnOverlayClick ? onClose : undefined}
          className={[
            "absolute inset-0 bg-black/50 pointer-events-auto",
            "transition-opacity ease-out motion-reduce:transition-none",
            visible ? "opacity-100" : "opacity-0",
          ].join(" ")}
          style={{ transitionDuration: `${ANIMATION_MS}ms` }}
        />
      )}

      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal={modal || undefined}
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : ariaLabel}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        data-side={side}
        data-state={visible ? "open" : "closed"}
        className={[
          "absolute inset-y-0 flex w-full flex-col pointer-events-auto",
          "bg-surface text-text-primary shadow-md outline-none",
          isRight ? "right-0 border-l border-border" : "left-0 border-r border-border",
          SIZE_CLASS[size],
          "transition-transform ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          visible ? "translate-x-0" : hiddenTransform,
          className,
        ].join(" ")}
        style={{ transitionDuration: `${ANIMATION_MS}ms` }}
      >
        {/* Header */}
        {(title || description || !hideCloseButton) && (
          <header className="flex items-start gap-4 border-b border-border px-6 py-5">
            <div className="min-w-0 flex-1">
              {title && (
                <h2
                  id={titleId}
                  className="text-xl leading-snug text-text-primary"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p
                  id={descriptionId}
                  className="mt-1 text-sm leading-relaxed text-text-secondary"
                >
                  {description}
                </p>
              )}
            </div>

            {!hideCloseButton && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className={[
                  "-mr-2 -mt-1 shrink-0 rounded-md p-2",
                  "text-text-secondary transition-colors cursor-pointer",
                  "hover:bg-hover hover:text-text-primary",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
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
            )}
          </header>
        )}

        {/* Body */}
        <div className={`scrollbar-subtle flex-1 overflow-y-auto px-6 py-5 ${bodyClassName}`}>
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-border bg-surface px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default SidePanel;