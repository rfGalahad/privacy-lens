import { z } from 'zod'

import { generalInformationSchema } from './generalInformationSchema'
import { purposeOfProcessingSchema } from './purposeOfProcessingSchema'
import { personalDataCollectedSchema } from './personalDataCollectedSchema'
import { dataSubjectsSchema } from './dataSubjectsSchema'
import { legalBasisSchema } from './legalBasisSchema'
import { dataFlowStorageSchema } from './dataFlowStorageSchema'
import { dataSharingSchema } from './dataSharingSchema'
import { dataRetentionSchema } from './dataRetentionSchema'
import { securityMeasuresSchema } from './securityMeasuresSchema'
import { privacyRisksSchema } from './privacyRisksSchema'
import { mitigationMeasuresSchema } from './mitigationMeasuresSchema'
import { approvalSignOffSchema } from './approvalSignOffSchema'
import { DEPARTMENT_OTHER_VALUE } from '../constants/departments'
import type { UploadedDocument } from './uploadedDocumentSchema'

const piaFormObjectSchema = z.object({
  ...generalInformationSchema.shape,
  ...purposeOfProcessingSchema.shape,
  ...personalDataCollectedSchema.shape,
  ...dataSubjectsSchema.shape,
  ...legalBasisSchema.shape,
  ...dataFlowStorageSchema.shape,
  ...dataSharingSchema.shape,
  ...dataRetentionSchema.shape,
  ...securityMeasuresSchema.shape,
  ...privacyRisksSchema.shape,
  ...mitigationMeasuresSchema.shape,
  ...approvalSignOffSchema.shape,
})

export const piaFormSchema = piaFormObjectSchema.superRefine((data, ctx) => {
  const requireSpecify = (
    condition: boolean,
    path: keyof typeof data,
    message: string
  ) => {
    if (condition && !data[path]) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message })
    }
  }

  requireSpecify(
    data.department === DEPARTMENT_OTHER_VALUE,
    'departmentOtherSpecify',
    'Please specify your department'
  )
  requireSpecify(
    data.isPurposeDocumented === 'yes',
    'purposeDocumentReference',
    'Please reference the document(s) that define the purpose'
  )
  requireSpecify(
    data.dataSubjects.includes('others'),
    'dataSubjectsOtherSpecify',
    'Please specify the other data subjects'
  )
  requireSpecify(
    data.legalBasis.includes('others'),
    'legalBasisOtherSpecify',
    'Please specify the other legal basis'
  )
  requireSpecify(
    data.storageLocations.includes('others'),
    'storageLocationOtherSpecify',
    'Please specify the other storage location'
  )
  requireSpecify(
    data.isTransferredToThirdParties === 'yes',
    'transferDetails',
    'Please specify the transfer details'
  )
  requireSpecify(
    data.disposalMethods.includes('others'),
    'disposalOtherSpecify',
    'Please specify the other disposal method'
  )
  requireSpecify(
    data.additionalControlsRequired === 'yes',
    'additionalControlsSpecify',
    'Please specify the additional controls or mitigation measures'
  )

  // LIA: summary or attachment
  if (
    data.legalBasis.includes('legitimate_interests') &&
    !data.legitimateInterestSummary.trim() &&
    data.legitimateInterestDocuments.length === 0
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['legitimateInterestSummary'],
      message: 'Please provide an LIA summary or attach the assessment',
    })
  }

  // Third parties
  if (data.isDataShared === 'yes' && data.thirdParties.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['thirdParties'],
      message: 'Please add at least one third party',
    })
  }

  // Sharing agreement evidence: upload or link
  if (
    data.hasSharingAgreement === 'yes' &&
    !data.sharingAgreementLink.trim() &&
    data.sharingAgreementDocuments.length === 0
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['sharingAgreementLink'],
      message: 'Please upload or link the agreement (DSA, DPA, or NDA)',
    })
  }
})

export type PIAFormValues = z.infer<typeof piaFormSchema>

export const piaFormDefaultValues = {
  // A. General Information
  projectName: '',
  projectDescription: '',
  department: '',
  departmentOtherSpecify: '',
  responsibleOfficerName: '',
  responsibleOfficerEmail: '',
  responsibleOfficerPhone: '',
  dateOfAssessment: '',
  estimatedDataSubjects: '',

  // B. Purpose of Processing
  purposeOfProcessing: '',
  isPurposeDocumented: '',
  purposeDocumentReference: '',
  purposeDocuments: [] as UploadedDocument[],
  processingCharacteristics: [] as string[],
  consequencesOfNotCollecting: '',

  // C. Personal Data Collected
  dataCategories: [] as string[],
  specificDataElements: [] as string[],
  vulnerableGroupsInvolved: [] as string[],

  // D. Data Subjects
  dataSubjects: [] as string[],
  dataSubjectsOtherSpecify: '',

  // E. Legal Basis
  legalBasis: [] as string[],
  legalBasisOtherSpecify: '',
  legitimateInterestSummary: '',
  legitimateInterestDocuments: [] as UploadedDocument[],

  // F. Data Flow and Storage
  collectionMethod: '',
  storageLocations: [] as string[],
  storageLocationOtherSpecify: '',
  isTransferredToThirdParties: '',
  transferDetails: '',
  internalAccessRoles: '',
  systemInterfaces: '',

  // G. Data Sharing
  isDataShared: '',
  thirdParties: [] as { name: string; purpose: string }[],
  isCrossBorderTransfer: 'na',
  hasSharingAgreement: '',
  sharingAgreementLink: '',
  sharingAgreementDocuments: [] as UploadedDocument[],

  // H. Data Retention
  retentionPeriod: '',
  disposalMethods: [] as string[],
  disposalOtherSpecify: '',

  // I. Security Measures
  organizationalSafeguards: '',
  organizationalDocuments: [] as UploadedDocument[],
  physicalSafeguards: '',
  physicalDocuments: [] as UploadedDocument[],
  technicalSafeguards: '',
  technicalDocuments: [] as UploadedDocument[],

  // J. Privacy Risks
  identifiedRisks: '',
  riskLikelihood: '',
  riskImpact: '',

  // K. Mitigation Measures
  existingControls: '',
  additionalControlsRequired: 'na',
  additionalControlsSpecify: '',
  residualRiskLevel: '',

  // L. Approval and Sign-off
  preparedBy: { name: '', date: '' },
  reviewedBy: { name: '' },
  approvedBy: { name: '' },
} as unknown as PIAFormValues