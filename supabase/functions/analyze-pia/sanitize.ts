// Only these fields are sent to Gemini
const FIELDS_SENT_TO_AI = [
  // General information
  'projectDescription', 'department', 'departmentOtherSpecify', 'estimatedDataSubjects',
  // Purpose
  'purposeOfProcessing', 'isPurposeDocumented', 'purposeDocumentReference',
  'processingCharacteristics', 'consequencesOfNotCollecting',
  // Data and data subjects
  'dataCategories', 'specificDataElements', 'vulnerableGroupsInvolved',
  'dataSubjects', 'dataSubjectsOtherSpecify',
  // Legal basis
  'legalBasis', 'legalBasisOtherSpecify', 'legitimateInterestSummary',
  // Data flow and storage
  'collectionMethod', 'storageLocations', 'storageLocationOtherSpecify',
  'isTransferredToThirdParties', 'transferDetails', 'internalAccessRoles', 'systemInterfaces',
  // Sharing
  'isDataShared', 'thirdParties', 'isCrossBorderTransfer', 'hasSharingAgreement',
  // Retention
  'retentionPeriod', 'disposalMethods', 'disposalOtherSpecify',
  // Security, risks and mitigation
  'organizationalSafeguards', 'physicalSafeguards', 'technicalSafeguards',
  'identifiedRisks', 'existingControls', 'additionalControlsRequired', 'additionalControlsSpecify',
];

// Only the number of files is sent, never names or links
const DOCUMENT_FIELDS = [
  'purposeDocuments', 
  'legitimateInterestDocuments', 
  'sharingAgreementDocuments',
  'organizationalDocuments', 
  'physicalDocuments', 
  'technicalDocuments',
];

const EMAIL_PATTERN = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const PH_MOBILE_PATTERN = /(\+63|\b0)[\s-]?9\d{2}[\s-]?\d{3}[\s-]?\d{4}/g;

const redact = (text: string) =>
  text.replace(EMAIL_PATTERN, '[email]').replace(PH_MOBILE_PATTERN, '[phone]');

const countFiles = (value: unknown) => (Array.isArray(value) ? value.length : 0);

/** Keeps only allowed fields and redacts emails and PH mobile numbers. */
export function sanitize(formValues: Record<string, unknown>) {
  const allowed = Object.fromEntries(
    FIELDS_SENT_TO_AI.map((field) => [field, formValues[field]]),
  );
  const redacted = JSON.parse(
    JSON.stringify(allowed, (_key, v) => (typeof v === 'string' ? redact(v) : v)),
  );

  return {
    ...redacted,
    hasSharingAgreementLink: Boolean(String(formValues.sharingAgreementLink ?? '').trim()),
    attachmentCounts: Object.fromEntries(
      DOCUMENT_FIELDS.map((field) => [field, countFiles(formValues[field])]),
    ),
  };
}