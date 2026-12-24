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

// "dataSubjectCategories" -> "Data subject categories", "PIAName" -> "PIA name"
export const toLabel = (key: string) => {
  const words = key
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(" ")
    .map((w, i) => (i === 0 || w === w.toUpperCase() ? w : w.toLowerCase()));
  const text = words.join(" ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const isEmpty = (value: unknown) =>
  value === null ||
  value === undefined ||
  value === "" ||
  (Array.isArray(value) && value.length === 0);