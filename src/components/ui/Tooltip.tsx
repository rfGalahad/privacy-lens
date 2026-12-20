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

export type TooltipSide = "top" | "bottom" | "left" | "right";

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
  multiline?: boolean;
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
  multiline = false,
  className = "",
  children,
}: TooltipProps) => {

  const anchorRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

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

    const clampX = (x: number) =>
      Math.min(Math.max(x, EDGE), window.innerWidth - t.width - EDGE);
    const clampY = (y: number) =>
      Math.min(Math.max(y, EDGE), window.innerHeight - t.height - EDGE);

    let top: number;
    let left: number;

    switch (side) {
      case "top":
        top = a.top - t.height - GAP;
        left = clampX(a.left + a.width / 2 - t.width / 2);
        break;
      case "bottom":
        top = a.bottom + GAP;
        left = clampX(a.left + a.width / 2 - t.width / 2);
        break;
      case "left":
        top = clampY(a.top + a.height / 2 - t.height / 2);
        left = a.left - t.width - GAP;
        break;
      case "right":
        top = clampY(a.top + a.height / 2 - t.height / 2);
        left = a.right + GAP;
        break;
    }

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

  const show = (ms: number) => {
    if (disabled) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), ms);
  };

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
            className={[
              "pointer-events-none fixed z-50 rounded-sm bg-gray-800 text-xs font-medium text-gray-50 shadow-md ring-1 ring-white/10 animate-[enter-fade_150ms_ease-out] motion-reduce:animate-none",
              multiline
                ? "w-64 whitespace-normal px-3 py-2 leading-snug"
                : "max-w-xs whitespace-nowrap px-2.5 py-1.5 leading-none",
            ].join(" ")}
          >
            {content}
          </span>,
          document.body,
        )}
    </span>
  );
};

export default Tooltip;