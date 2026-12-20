import { z } from 'zod'

export const personalDataCollectedSchema = z.object({
  dataCategories: z
    .array(z.enum(['personal', 'sensitive', 'privileged', 'na']))
    .min(1, 'Please select at least one category'),

  specificDataElements: z
    .array(z.string().min(1).max(200, 'Each item must be under 200 characters'))
    .min(1, 'Add at least one data element')
    .max(50, 'Limit is 50 data elements'),

  vulnerableGroupsInvolved: z
    .array(z.enum(['minors', 'elderly', 'pwds', 'marginalized', 'none']))
    .min(1, 'Select at least one option, or "None"')
    .refine((v) => !(v.includes('none') && v.length > 1), {
      message: '"None" cannot be combined with other options',
    }),
})

export type PersonalDataCollectedValues = z.infer<typeof personalDataCollectedSchema>
export const personalDataCollectedFieldNames = personalDataCollectedSchema.keyof().options