export type PageItem = number | 'ellipsis-left' | 'ellipsis-right';

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/**
 * Builds the visible page list, e.g. 1 … 9 10 11 … 20.
 * The slot count stays constant (siblings * 2 + 5) so the control doesn't jump in width.
 */
export const getPageRange = (current: number, total: number, siblings = 1): PageItem[] => {
  const totalSlots = siblings * 2 + 5;
  if (total <= totalSlots) return range(1, total);

  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, total);
  const showLeftDots = left > 3;
  const showRightDots = right < total - 2;
  const edgeCount = 3 + siblings * 2;

  if (!showLeftDots && showRightDots) {
    return [...range(1, edgeCount), 'ellipsis-right', total];
  }
  if (showLeftDots && !showRightDots) {
    return [1, 'ellipsis-left', ...range(total - edgeCount + 1, total)];
  }
  return [1, 'ellipsis-left', ...range(left, right), 'ellipsis-right', total];
};