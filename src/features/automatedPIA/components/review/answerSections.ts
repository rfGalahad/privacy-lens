import type { PIAFormValues } from '../../schema/piaFormSchema';
import { PROCESSING_CHARACTERISTIC_OPTIONS } from '../../schema/purposeOfProcessingSchema';
import { YES_NO_NA_OPTIONS } from '../../schema/sharedEnums';
import {
  DATA_CATEGORY_OPTIONS,
  DATA_SUBJECT_OPTIONS,
  DISPOSAL_METHOD_OPTIONS,
  LEGAL_BASIS_OPTIONS,
  STORAGE_LOCATION_OPTIONS,
  VULNERABLE_GROUP_OPTIONS,
} from '../../constants/piaOptions'; 
import { DEPARTMENT_OPTIONS } from '../../constants/departments';

export type Option = string | { label: string; value: unknown };

export interface Field {
  key: keyof PIAFormValues;
  label: string;
  options?: readonly Option[];
  other?: keyof PIAFormValues; // text shown in place of "Others"
  type?: 'date' | 'thirdParties' | 'files';
}

const yesNo = YES_NO_NA_OPTIONS;

export const ANSWER_SECTIONS: { title: string; fields: Field[] }[] = [
  {
    title: 'General information',
    fields: [
      { key: 'projectName', label: 'Project name' },
      { key: 'projectDescription', label: 'Description' },
      { key: 'department', label: 'Department', options: DEPARTMENT_OPTIONS, other: 'departmentOtherSpecify' },
      { key: 'responsibleOfficerName', label: 'Responsible officer' },
      { key: 'responsibleOfficerEmail', label: 'Email' },
      { key: 'responsibleOfficerPhone', label: 'Phone' },
      { key: 'dateOfAssessment', label: 'Date of assessment', type: 'date' },
      { key: 'estimatedDataSubjects', label: 'Estimated data subjects' },
    ],
  },
  {
    title: 'Purpose of processing',
    fields: [
      { key: 'purposeOfProcessing', label: 'Purpose' },
      { key: 'isPurposeDocumented', label: 'Purpose documented', options: yesNo },
      { key: 'purposeDocumentReference', label: 'Document reference' },
      { key: 'purposeDocuments', label: 'Supporting files', type: 'files' },
      { key: 'processingCharacteristics', label: 'Characteristics', options: PROCESSING_CHARACTERISTIC_OPTIONS },
      { key: 'consequencesOfNotCollecting', label: 'If data is not collected' },
    ],
  },
  {
    title: 'Personal data and data subjects',
    fields: [
      { key: 'dataCategories', label: 'Data categories', options: DATA_CATEGORY_OPTIONS },
      { key: 'specificDataElements', label: 'Data elements' },
      { key: 'vulnerableGroupsInvolved', label: 'Vulnerable groups', options: VULNERABLE_GROUP_OPTIONS },
      { key: 'dataSubjects', label: 'Data subjects', options: DATA_SUBJECT_OPTIONS, other: 'dataSubjectsOtherSpecify' },
    ],
  },
  {
    title: 'Legal basis',
    fields: [
      { key: 'legalBasis', label: 'Legal basis', options: LEGAL_BASIS_OPTIONS, other: 'legalBasisOtherSpecify' },
      { key: 'legitimateInterestSummary', label: 'Legitimate interest summary' },
      { key: 'legitimateInterestDocuments', label: 'Assessment files', type: 'files' },
    ],
  },
  {
    title: 'Data flow and storage',
    fields: [
      { key: 'collectionMethod', label: 'Collection method' },
      { key: 'storageLocations', label: 'Storage locations', options: STORAGE_LOCATION_OPTIONS, other: 'storageLocationOtherSpecify' },
      { key: 'isTransferredToThirdParties', label: 'Transferred to third parties', options: yesNo },
      { key: 'transferDetails', label: 'Transfer details' },
      { key: 'internalAccessRoles', label: 'Internal access' },
      { key: 'systemInterfaces', label: 'System interfaces' },
    ],
  },
  {
    title: 'Data sharing',
    fields: [
      { key: 'isDataShared', label: 'Data shared', options: yesNo },
      { key: 'thirdParties', label: 'Third parties', type: 'thirdParties' },
      { key: 'isCrossBorderTransfer', label: 'Cross-border transfer', options: yesNo },
      { key: 'hasSharingAgreement', label: 'Sharing agreement', options: yesNo },
      { key: 'sharingAgreementLink', label: 'Agreement link' },
      { key: 'sharingAgreementDocuments', label: 'Agreement files', type: 'files' },
    ],
  },
  {
    title: 'Retention and disposal',
    fields: [
      { key: 'retentionPeriod', label: 'Retention period' },
      { key: 'disposalMethods', label: 'Disposal methods', options: DISPOSAL_METHOD_OPTIONS, other: 'disposalOtherSpecify' },
    ],
  },
  {
    title: 'Security measures',
    fields: [
      { key: 'organizationalSafeguards', label: 'Organizational' },
      { key: 'organizationalDocuments', label: 'Organizational files', type: 'files' },
      { key: 'physicalSafeguards', label: 'Physical' },
      { key: 'physicalDocuments', label: 'Physical files', type: 'files' },
      { key: 'technicalSafeguards', label: 'Technical' },
      { key: 'technicalDocuments', label: 'Technical files', type: 'files' },
    ],
  },
  {
    title: 'Risks and mitigation',
    fields: [
      { key: 'identifiedRisks', label: 'Identified risks' },
      { key: 'existingControls', label: 'Existing controls' },
      { key: 'additionalControlsRequired', label: 'Additional controls required', options: yesNo },
      { key: 'additionalControlsSpecify', label: 'Additional controls' },
    ],
  },
];