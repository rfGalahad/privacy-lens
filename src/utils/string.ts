//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type NameParts = {
  first?: string | null;
  middle?: string | null;
  last?: string | null;
  suffix?: string | null;
};

//-----------------------------------------------------------
// UTILS
//-----------------------------------------------------------

export const getFullName = ({ first, middle, last, suffix }: NameParts): string =>
  [first, middle, last, suffix].filter(Boolean).join(' ');

export const getInitials = (name?: string | null): string => {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};