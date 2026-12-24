import { isEmpty } from '@/utils/string';
import type { PIAFormValues } from '../../schema/piaFormSchema';
import { ANSWER_SECTIONS, type Field } from './answerSections';
import { formatDate } from '@/utils/date';

const HIDE_WHEN_EMPTY = new Set<string>([
  'purposeDocumentReference',
  'legitimateInterestSummary',
  'transferDetails',
  'thirdParties',
  'sharingAgreementLink',
  'additionalControlsSpecify',
]);

const toText = (field: Field, values: PIAFormValues, item: unknown) => {
  if (item === 'others' && field.other && values[field.other]) {
    return `Others: ${values[field.other]}`;
  }
  const match = field.options?.find((o) => typeof o !== 'string' && o.value === item);
  return typeof match === 'object' ? match.label : String(item);
};

const Value = ({ field, values }: { field: Field; values: PIAFormValues }) => {

  const value: unknown = values[field.key];

  if (isEmpty(value)) return <span className="text-text-muted">Not provided</span>;

  if (field.type === 'thirdParties') {
    return (
      <ul className="flex flex-col gap-2">
        {values.thirdParties.map((party, i) => (
          <li key={i}>
            <span className="font-medium">{party.name}</span>
            <span className="block text-text-secondary">{party.purpose}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (field.type === 'files') {
    const files = value as { fileName?: string; file_name?: string; name?: string }[];
    return (
      <ul>
        {files.map((file, i) => (
          <li key={i} className="break-all">
            {file.fileName ?? file.file_name ?? file.name ?? `File ${i + 1}`}
          </li>
        ))}
      </ul>
    );
  }

  if (Array.isArray(value)) {
    return (
      <ul className="flex flex-wrap gap-1.5">
        {value.map((item, i) => (
          <li key={i} className="rounded border border-border px-2 py-0.5 text-xs">
            {toText(field, values, item)}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <span className="whitespace-pre-line wrap-break-word">
      {field.type === 'date' ? formatDate(String(value)) : toText(field, values, value)}
    </span>
  );
};

export const AnswersPanel = ({ values }: { values: PIAFormValues }) => {
  
  const sections = ANSWER_SECTIONS.map(({ title, fields }) => ({
    title,
    fields: fields.filter(
      ({ key, type }) =>
        !isEmpty(values[key]) || (type !== 'files' && !HIDE_WHEN_EMPTY.has(key)),
    ),
  }));

  const shown = sections.flatMap((s) => s.fields);
  const answered = shown.filter(({ key }) => !isEmpty(values[key])).length;

  return (
    <details className="group rounded-md border border-border bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md px-5 py-4 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-current [&::-webkit-details-marker]:hidden">
        <span className="flex flex-col">
          <span className="text-sm font-semibold text-text-primary">Submitted answers</span>
          <span className="text-xs text-text-muted">
            {answered} of {shown.length} answered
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

      {sections.map(({ title, fields }) => (
        <section key={title} className="border-t border-border px-5 py-4">
          <h3 className="mb-2 text-sm font-semibold text-text-primary">{title}</h3>
          <dl>
            {fields.map((field) => (
              <div key={field.key} className="grid gap-1 py-2 sm:grid-cols-[13rem_1fr] sm:gap-4">
                <dt className="text-sm text-text-muted">{field.label}</dt>
                <dd className="min-w-0 max-w-prose text-sm leading-relaxed text-text-primary">
                  <Value field={field} values={values} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </details>
  );
};