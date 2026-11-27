import type { PIAFormValues } from "../../schema/piaFormSchema";

const HIDDEN = [
  'preparedBy', 
  'reviewedBy', 
  'approvedBy'
];

const toLabel = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
const toText = (value: unknown) => (Array.isArray(value) ? value.join(', ') : String(value || '—'));

export const AnswersPanel = ({ values }: { values: PIAFormValues }) => (
  <details className="rounded-md border border-border bg-surface">
    <summary className="cursor-pointer px-5 py-4 text-sm font-semibold uppercase text-text-primary">
      Submitted answers
    </summary>
    <dl className="grid grid-cols-1 gap-x-8 gap-y-3 border-t border-border p-5 md:grid-cols-2">
      {Object.entries(values)
        .filter(([key]) => !HIDDEN.includes(key))
        .map(([key, value]) => (
          <div key={key}>
            <dt className="text-xs text-text-muted">{toLabel(key)}</dt>
            <dd className="text-sm text-text-primary">{toText(value)}</dd>
          </div>
        ))}
    </dl>
  </details>
);