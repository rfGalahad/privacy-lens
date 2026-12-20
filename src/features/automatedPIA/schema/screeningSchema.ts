import { SCREENING_CRITERIA } from '../constants/screeningCriteria'

/** One string[] per criterion, keyed by criterion id. */
export type ScreeningValues = Record<string, string[]>

export const screeningDefaultValues: ScreeningValues = Object.fromEntries(
  SCREENING_CRITERIA.map((c) => [c.id, [] as string[]])
)