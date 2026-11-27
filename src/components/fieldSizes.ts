export type FieldSize = 'sm' | 'md' | 'lg';

// Mirrors Button's sizeStyles (padding + font size)
export const fieldSizeStyles: Record<FieldSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
};

// Same sizes for dropdown options
export const optionSizeStyles: Record<FieldSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
};