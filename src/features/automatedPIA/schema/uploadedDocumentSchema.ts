import { z } from 'zod'

export const uploadedDocumentSchema = z.object({
  id: z.string(),
  name: z.string(),
  size: z.number(),
  url: z.string().optional(),
})

export type UploadedDocument = z.infer<typeof uploadedDocumentSchema>