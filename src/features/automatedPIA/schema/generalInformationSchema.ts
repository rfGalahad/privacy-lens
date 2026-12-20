import { z } from 'zod'

export const LARGE_SCALE_THRESHOLD = 10_000

const normalizeCount = (value: string) => value.replace(/,/g, '').trim()

export const generalInformationSchema = z.object({
  projectName: z
    .string()
    .min(1, 'Project / System / Process name is required')
    .max(200, 'Project / System / Process name must be under 200 characters'),

  projectDescription: z
    .string()
    .min(1, 'Project description is required')
    .max(2000, 'Project description must be under 2000 characters'),

  department: z.string().min(1, 'Department is required'),

  // Required only when department === 'others' (enforced at field level + full schema)
   departmentOtherSpecify: z
    .string()
    .max(200, 'Department must be under 200 characters')
    .or(z.literal('')),

  responsibleOfficerName: z.string().min(1, 'Responsible officer name is required'),

  responsibleOfficerEmail: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),

  responsibleOfficerPhone: z.string().or(z.literal('')),

  dateOfAssessment: z.string().min(1, 'Start date is required'),

  estimatedDataSubjects: z
    .string()
    .min(1, 'Estimated number of data subjects is required')
    .refine(
      (v) => /^\d+$/.test(normalizeCount(v)),
      'Enter a whole number (0 or greater)',
    ),
})

export type GeneralInformationValues = z.infer<typeof generalInformationSchema>

export const generalInformationFieldNames = generalInformationSchema.keyof().options

//-----------------------------------------------------------
// LARGE-SCALE PROCESSING
//-----------------------------------------------------------

export const parseDataSubjectCount = (value?: string): number | null => {
  if (!value) return null
  const cleaned = normalizeCount(value)
  return /^\d+$/.test(cleaned) ? Number(cleaned) : null
}

export const isLargeScaleProcessing = (value?: string): boolean => {
  const count = parseDataSubjectCount(value)
  return count !== null && count >= LARGE_SCALE_THRESHOLD
}