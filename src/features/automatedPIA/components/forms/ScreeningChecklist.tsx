import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react'
import { withForm } from '@/lib/form'

import { SCREENING_CRITERIA } from '../../constants/screeningCriteria'
import { screeningDefaultValues } from '../../schema/screeningSchema'
import { evaluateScreening } from '../../utils/evaluateScreening'

//-----------------------------------------------------------
// HELPERS
//-----------------------------------------------------------

const countSelected = (values: unknown, id: string) => {
  const value = (values as Record<string, unknown>)[id]
  return Array.isArray(value) ? value.length : 0
}

//-----------------------------------------------------------
// SCREENING CHECKLIST (STEP 0)
//-----------------------------------------------------------

export const ScreeningChecklist = withForm({
  defaultValues: screeningDefaultValues,
  props: {} as { onContinue: () => void },
  render: ({ form, onContinue }) => (
    <form.Subscribe selector={(state) => state.values}>
      {(values) => {
        const result = evaluateScreening(values)
        const flaggedCount = result.triggers.length
        const total = SCREENING_CRITERIA.length

        return (
          <div className="overflow-hidden rounded-md border border-border bg-surface shadow-md">
            {/* HEADER */}
            <header className="flex flex-col gap-2 border-b border-border px-5 py-5 md:px-6">
              <h2 className="text-2xl font-bold text-text-primary">
                Screening checklist
              </h2>
              <p className="max-w-prose text-sm leading-relaxed text-text-secondary">
                Tick every statement that applies to this project. If any one applies, a full
                Privacy Impact Assessment (PIA) is mandatory.
              </p>
            </header>

            {/* CRITERIA */}
            <div className="grid gap-4 p-5 md:grid-cols-2 md:p-6">
              {SCREENING_CRITERIA.map(({ id, title, summary, icon: Icon, indicators }) => {
                const triggered = result.criteria.find((c) => c.criterion.id === id)?.triggered
                const selected = countSelected(values, id)

                return (
                  <section
                    key={id}
                    aria-labelledby={`criterion-${id}`}
                    className={`flex flex-col gap-4 rounded-md border border-l-4 p-4 transition-colors duration-200 ${
                      triggered
                        ? 'border-alert-warning-border border-l-warning bg-alert-warning-bg'
                        : 'border-border bg-surface-2/40 hover:border-border-2'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors duration-200 ${
                          triggered
                            ? 'bg-warning-dim text-warning'
                            : 'bg-surface-2 text-text-secondary'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>

                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <h3
                            id={`criterion-${id}`}
                            className="text-sm font-semibold text-text-primary"
                          >
                            {title}
                          </h3>
                          {triggered && (
                            <span className="rounded-full border border-alert-warning-border bg-warning-dim px-2 py-0.5 text-xs font-medium text-alert-warning-text">
                              Triggers PIA
                            </span>
                          )}
                        </div>
                        <p className="text-sm leading-relaxed text-text-secondary">{summary}</p>
                      </div>
                    </div>

                    <form.AppField name={id}>
                      {(field) => <field.CheckboxGroup label={title} options={indicators} />}
                    </form.AppField>

                    <p className="mt-auto text-xs text-text-muted" aria-hidden="true">
                      {selected === 0 ? 'None selected' : `${selected} selected`}
                    </p>
                  </section>
                )
              })}
            </div>

            {/* RESULT + ACTION (sticks to the bottom so the action is always reachable) */}
            <footer
              className={`sticky bottom-0 flex flex-col gap-4 border-t px-5 py-4 backdrop-blur md:flex-row md:items-center md:justify-between md:px-6 ${
                result.mandatory
                  ? 'border-alert-warning-border bg-alert-warning-bg'
                  : 'border-border bg-surface-2'
              }`}
            >
              <div role="status" aria-live="polite" className="flex items-start gap-3">
                {result.mandatory ? (
                  <>
                    <ShieldAlert
                      className="mt-0.5 h-5 w-5 shrink-0 text-warning"
                      aria-hidden="true"
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-text-primary">
                        Full PIA is mandatory
                        <span className="ml-2 font-normal text-text-secondary">
                          {flaggedCount} of {total} areas flagged
                        </span>
                      </p>
                      <p className="text-text-secondary">
                        Triggered by {result.triggers.map((t) => t.criterion.title).join(', ')}.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-text-primary">
                        No mandatory triggers selected
                      </p>
                      <p className="text-text-secondary">
                        This screening doesn’t require a full PIA, but you can still complete one.
                      </p>
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={onContinue}
                className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-md border px-5 py-2.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                  result.mandatory
                    ? 'border-accent bg-accent text-[#020d1c] hover:bg-accent-hover'
                    : 'border-border-2 bg-transparent text-text-primary hover:bg-hover'
                }`}
              >
                {result.mandatory ? 'Start full PIA' : 'Continue with PIA anyway'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </footer>
          </div>
        )
      }}
    </form.Subscribe>
  ),
})