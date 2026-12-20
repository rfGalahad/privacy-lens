import { z } from 'zod'
import { yesNoNaSchema } from './sharedEnums'
import { uploadedDocumentSchema } from './uploadedDocumentSchema'

export const PROCESSING_CHARACTERISTIC_OPTIONS = [
  { label: 'Novel technologies (AI/ML, facial recognition)', value: 'novel-technologies' },
  { label: 'Automated profiling', value: 'automated-profiling' },
  { label: 'Behavioral tracking', value: 'behavioral-tracking' },
]

export const purposeOfProcessingSchema = z.object({
  purposeOfProcessing: z
    .string()
    .min(1, 'Please describe the purpose of processing')
    .max(2000, 'Must be under 2000 characters'),

  isPurposeDocumented: yesNoNaSchema,

  // Required when isPurposeDocumented === 'yes' (enforced in the field validator and piaFormSchema)
  purposeDocumentReference: z
    .string()
    .max(500, 'Must be under 500 characters')
    .or(z.literal('')),

  // Optional supporting files
  purposeDocuments: z.array(uploadedDocumentSchema),

  processingCharacteristics: z.array(
    z.enum(['novel-technologies', 'automated-profiling', 'behavioral-tracking']),
  ),

  consequencesOfNotCollecting: z
    .string()
    .min(1, 'Please describe what would happen if the data is not collected')
    .max(2000, 'Must be under 2000 characters'),
})

export type PurposeOfProcessingValues = z.infer<typeof purposeOfProcessingSchema>
export const purposeOfProcessingFieldNames = purposeOfProcessingSchema.keyof().options