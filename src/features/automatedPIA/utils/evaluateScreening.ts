import {
  SCREENING_CRITERIA,
  type ScreeningCriterion,
  type ScreeningIndicator,
} from '../constants/screeningCriteria'
import type { ScreeningValues } from '../schema/screeningSchema'

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export interface CriterionResult {
  criterion: ScreeningCriterion
  matched: ScreeningIndicator[]
  triggered: boolean
}

export interface ScreeningResult {
  /** True when at least one criterion is triggered: a full PIA is mandatory. */
  mandatory: boolean
  criteria: CriterionResult[]
  triggers: CriterionResult[]
}

//-----------------------------------------------------------
// TRIGGER LOGIC
// A criterion triggers when any of its indicators is ticked.
// A full PIA is mandatory when any criterion triggers.
//-----------------------------------------------------------

export function evaluateScreening(values: ScreeningValues): ScreeningResult {
  const criteria = SCREENING_CRITERIA.map((criterion): CriterionResult => {
    const selected = values[criterion.id] ?? []
    const matched = criterion.indicators.filter((i) => selected.includes(i.value))
    return { criterion, matched, triggered: matched.length > 0 }
  })

  const triggers = criteria.filter((c) => c.triggered)

  return { mandatory: triggers.length > 0, criteria, triggers }
}