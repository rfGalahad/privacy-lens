import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type TooltipSide = "top" | "bottom";

export interface TooltipProps {
  /** Tooltip content. */
  content: ReactNode;
  side?: TooltipSide;
  /** Hover delay in ms. Keyboard focus always shows immediately. Default: 300 */
  delay?: number;
  /** Skip the tooltip and render children as-is. */
  disabled?: boolean;
  /** Classes for the wrapper around the trigger. */
  className?: string;
  children: ReactNode;
}

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const GAP = 8; // space between trigger and tooltip
const EDGE = 8; // minimum space from the viewport edge

//-----------------------------------------------------------
// MAIN COMPONENT
//-----------------------------------------------------------

export const Tooltip = ({
  content,
  side = "top",
  delay = 300,
  disabled = false,
  className = "",
  children,
}: TooltipProps) => {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const show = (ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), ms);
  };

  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    setOpen(false);
    setPos(null);
  }, []);

  // Measure after render, then place the tooltip and keep it inside the viewport.
  useLayoutEffect(() => {
    if (!open || !anchorRef.current || !tipRef.current) return;
    const a = anchorRef.current.getBoundingClientRect();
    const t = tipRef.current.getBoundingClientRect();

    const center = a.left + a.width / 2;
    const left = Math.min(
      Math.max(center - t.width / 2, EDGE),
      window.innerWidth - t.width - EDGE,
    );
    const top = side === "top" ? a.top - t.height - GAP : a.bottom + GAP;

    setPos({ top, left });
  }, [open, side, content]);

  // A fixed tooltip would drift away from its trigger, so close it on scroll/resize.
  useEffect(() => {
    if (!open) return;
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [open, hide]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (disabled) return <>{children}</>;

  return (
    <span
      ref={anchorRef}
      className={["inline-flex", className].join(" ")}
      onMouseEnter={() => show(delay)}
      onMouseLeave={hide}
      onMouseDown={hide}
      onFocus={(e) => {
        // Keyboard focus only, so a mouse click doesn't leave it open.
        if (e.target.matches(":focus-visible")) show(0);
      }}
      onBlur={hide}
      onKeyDown={(e) => e.key === "Escape" && hide()}
    >
      {children}
      {open &&
        createPortal(
          <span
            ref={tipRef}
            role="presentation"
            style={{
              top: pos?.top ?? 0,
              left: pos?.left ?? 0,
              visibility: pos ? "visible" : "hidden",
            }}
            className="pointer-events-none fixed z-50 max-w-xs whitespace-nowrap rounded-sm bg-gray-800 px-2.5 py-1.5 text-xs font-medium leading-none text-gray-50 shadow-md ring-1 ring-white/10 animate-[enter-fade_150ms_ease-out] motion-reduce:animate-none"
          >
            {content}
          </span>,
          document.body,
        )}
    </span>
  );
};

export default Tooltip;