export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
type FormAnswers = Record<string, unknown>;

//-----------------------------------------------------------
// CONFIG: tune the scoring here
//-----------------------------------------------------------

export const LARGE_SCALE_THRESHOLD = 10_000; // keep in sync with the form schema

const WEIGHTS = {
  // data sensitivity
  sensitive: 20,
  privileged: 10,
  minors: 12,
  otherVulnerable: 6,
  largeScale: 10,
  // processing characteristics
  'novel-technologies': 8,
  'automated-profiling': 6,
  'behavioral-tracking': 6,
  // exposure
  shared: 6,
  noAgreement: 8,
  thirdPartyTransfer: 4,
  crossBorder: 6,
  externalStorage: 4,
  // control gaps
  noLegalBasis: 8,
  noTechnical: 8,
  noOrganizational: 5,
  noPhysical: 3,
  noRetention: 4,
  noDisposal: 3,
  purposeNotDocumented: 2,
} as const;

const LEVEL_THRESHOLDS = { critical: 70, high: 45, medium: 20 } as const;

//-----------------------------------------------------------
// HELPERS
//-----------------------------------------------------------

const toList = (answer: unknown): string[] =>
  Array.isArray(answer) ? answer.map(String) : [];

/** Empty text, or a non-answer such as "N/A" or "none". */
const isBlankText = (answer: unknown) =>
  typeof answer !== 'string' || /^(n\/?a|none|-+)?\.?$/i.test(answer.trim());

/** True if at least one real option (not "na") is ticked. */
const hasSelection = (answer: unknown) => toList(answer).some((v) => v !== 'na');

const isLargeScale = (answer: unknown) => {
  const cleaned = String(answer ?? '').replace(/,/g, '').trim();
  return /^\d+$/.test(cleaned) && Number(cleaned) >= LARGE_SCALE_THRESHOLD;
};

const sum = (rules: [boolean, number][]) =>
  rules.reduce((total, [applies, points]) => total + (applies ? points : 0), 0);

//-----------------------------------------------------------
// PUBLIC FUNCTION
//-----------------------------------------------------------

export function computeRisk(a: FormAnswers) {
  const categories = toList(a.dataCategories);
  const vulnerable = toList(a.vulnerableGroupsInvolved);
  const characteristics = toList(a.processingCharacteristics);
  const storage = toList(a.storageLocations);
  const isShared = a.isDataShared === 'yes';

  const breakdown = {
    sensitivity: sum([
      [categories.includes('sensitive'), WEIGHTS.sensitive],
      [categories.includes('privileged'), WEIGHTS.privileged],
      [vulnerable.includes('minors'), WEIGHTS.minors],
      [
        !vulnerable.includes('minors') && vulnerable.some((v) => v !== 'none'),
        WEIGHTS.otherVulnerable,
      ],
      [isLargeScale(a.estimatedDataSubjects), WEIGHTS.largeScale],
    ]),
    processing: sum(
      (['novel-technologies', 'automated-profiling', 'behavioral-tracking'] as const).map(
        (c): [boolean, number] => [characteristics.includes(c), WEIGHTS[c]],
      ),
    ),
    exposure: sum([
      [isShared, WEIGHTS.shared],
      [isShared && a.hasSharingAgreement !== 'yes', WEIGHTS.noAgreement],
      [a.isTransferredToThirdParties === 'yes', WEIGHTS.thirdPartyTransfer],
      [a.isCrossBorderTransfer === 'yes', WEIGHTS.crossBorder],
      [storage.includes('cloud') || storage.includes('third_party'), WEIGHTS.externalStorage],
    ]),
    gaps: sum([
      [!hasSelection(a.legalBasis), WEIGHTS.noLegalBasis],
      [isBlankText(a.technicalSafeguards), WEIGHTS.noTechnical],
      [isBlankText(a.organizationalSafeguards), WEIGHTS.noOrganizational],
      [isBlankText(a.physicalSafeguards), WEIGHTS.noPhysical],
      [isBlankText(a.retentionPeriod), WEIGHTS.noRetention],
      [!hasSelection(a.disposalMethods), WEIGHTS.noDisposal],
      [a.isPurposeDocumented === 'no', WEIGHTS.purposeNotDocumented],
    ]),
  };

  const score = Math.min(100, Object.values(breakdown).reduce((t, p) => t + p, 0));

  const level: RiskLevel =
    score >= LEVEL_THRESHOLDS.critical ? 'critical'
    : score >= LEVEL_THRESHOLDS.high ? 'high'
    : score >= LEVEL_THRESHOLDS.medium ? 'medium'
    : 'low';

  return { score, level, breakdown };
}