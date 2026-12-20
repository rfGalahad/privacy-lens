import { z } from 'zod'
import { yesNoNaSchema } from './sharedEnums'
import type { UploadedDocument } from './uploadedDocumentSchema'

export const thirdPartySchema = z.object({
  name: z.string().trim().min(1, 'Please enter the third party name'),
  purpose: z.string().trim().min(1, 'Please enter the purpose of sharing'),
})

export const dataSharingSchema = z.object({
  isDataShared: yesNoNaSchema,
  thirdParties: z.array(thirdPartySchema),
  isCrossBorderTransfer: yesNoNaSchema,
  hasSharingAgreement: yesNoNaSchema,
  sharingAgreementLink: z.string(),
  sharingAgreementDocuments: z.array(z.custom<UploadedDocument>()),
})

export type DataSharingValues = z.infer<typeof dataSharingSchema>
export const dataSharingFieldNames = dataSharingSchema.keyof().options