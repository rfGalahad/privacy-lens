import type { PIAFormValues } from "../../schema/piaFormSchema";

const HIDDEN = new Set(["preparedBy", "reviewedBy", "approvedBy"]);

// "dataSubjectCategories" -> "Data subject categories", "PIAName" -> "PIA name"
const toLabel = (key: string) => {
  const words = key
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(" ")
    .map((w, i) => (i === 0 || w === w.toUpperCase() ? w : w.toLowerCase()));
  const text = words.join(" ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const isEmpty = (value: unknown) =>
  value === null ||
  value === undefined ||
  value === "" ||
  (Array.isArray(value) && value.length === 0);

const Value = ({ value }: { value: unknown }) => {
  if (isEmpty(value)) {
    return <span className="text-text-muted">Not provided</span>;
  }

  if (typeof value === "boolean") {
    return <span>{value ? "Yes" : "No"}</span>;
  }

  if (Array.isArray(value)) {
    return (
      <ul className="flex flex-wrap gap-1.5">
        {value.map((item, i) => (
          <li
            key={`${String(item)}-${i}`}
            className="rounded border border-border px-2 py-0.5 text-xs text-text-primary"
          >
            {String(item)}
          </li>
        ))}
      </ul>
    );
  }

  return <span className="whitespace-pre-line break-words">{String(value)}</span>;
};

export const AnswersPanel = ({ values }: { values: PIAFormValues }) => {
  const entries = Object.entries(values).filter(([key]) => !HIDDEN.has(key));
  const answered = entries.filter(([, value]) => !isEmpty(value)).length;

  return (
    <details className="group rounded-md border border-border bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md px-5 py-4 [&::-webkit-details-marker]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
        <span className="flex flex-col">
          <span className="text-sm font-semibold text-text-primary">
            Submitted answers
          </span>
          <span className="text-xs text-text-muted">
            {answered} of {entries.length} answered
          </span>
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="h-4 w-4 shrink-0 text-text-muted transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 8l5 5 5-5" />
        </svg>
      </summary>

      <dl className="grid grid-cols-1 border-t border-border md:grid-cols-2">
        {entries.map(([key, value]) => (
          <div
            key={key}
            className="flex flex-col gap-1 border-b border-border px-5 py-3 last:border-b-0 md:[&:nth-last-child(2):nth-child(odd)]:border-b-0"
          >
            <dt className="text-xs font-medium text-text-muted">{toLabel(key)}</dt>
            <dd className="text-sm leading-relaxed text-text-primary">
              <Value value={value} />
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
};