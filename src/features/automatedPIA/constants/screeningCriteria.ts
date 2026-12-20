import {
  Users,
  Fingerprint,
  Globe2,
  HeartHandshake,
  Cog,
  Cpu,
  Eye,
  Gavel,
  type LucideIcon,
} from 'lucide-react'

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export interface ScreeningIndicator {
  value: string
  label: string
}

export interface ScreeningCriterion {
  /** Also the form field name. Its value is the array of ticked indicator values. */
  id: string
  title: string
  summary: string
  icon: LucideIcon
  /** Ticking ANY indicator triggers the criterion. */
  indicators: ScreeningIndicator[]
}

//-----------------------------------------------------------
// NPC ISSUANCES
// Add future National Privacy Commission issuances here. Each entry
// appears as a checkbox under "NPC mandate" and triggers a mandatory
// PIA when ticked. No other code changes needed.
//-----------------------------------------------------------

export const NPC_ISSUANCES: ScreeningIndicator[] = [
  // { value: 'npc-issuance-example', label: 'NPC Circular No. XXXX-XX applies to this processing' },
]

//-----------------------------------------------------------
// CRITERIA
//-----------------------------------------------------------

export const SCREENING_CRITERIA: ScreeningCriterion[] = [
  {
    id: 'personnelSensitive',
    title: 'Sensitive data of 100+ personnel',
    summary: 'Scale of personnel data, or data that is central to what you do.',
    icon: Users,
    indicators: [
      { value: 'personnel-100-plus', label: 'Processes sensitive personal data of 100 or more personnel' },
      { value: 'personnel-core-activity', label: 'Processing sensitive personal data is a core business activity' },
    ],
  },
  {
    id: 'highRiskData',
    title: 'High-risk data',
    summary: 'Categories of data that can cause serious harm if exposed.',
    icon: Fingerprint,
    indicators: [
      { value: 'financial-records', label: 'Financial records' },
      { value: 'biometric-data', label: 'Biometric data (fingerprints, face, iris, voice)' },
      { value: 'minors-data', label: "Minors' data (individuals under 18)" },
    ],
  },
  {
    id: 'largeScale',
    title: 'Large-scale processing',
    summary: 'Volume of people affected or breadth of monitoring.',
    icon: Globe2,
    indicators: [
      { value: 'individuals-10k', label: 'Processes data of 10,000 or more individuals annually' },
      { value: 'wide-surveillance', label: 'Involves wide-area or systematic surveillance (e.g. CCTV networks, location monitoring)' },
    ],
  },
  {
    id: 'vulnerableGroups',
    title: 'Vulnerable groups',
    summary: 'People who may be less able to understand or contest how their data is used.',
    icon: HeartHandshake,
    indicators: [
      { value: 'vulnerable-elderly', label: 'Elderly persons' },
      { value: 'vulnerable-pwd', label: 'Persons with disabilities (PWDs)' },
      { value: 'vulnerable-marginalized', label: 'Marginalized communities' },
    ],
  },
  {
    id: 'automatedDecisions',
    title: 'Automated decisions or profiling',
    summary: 'Outcomes with legal or similarly significant effects on a person.',
    icon: Cog,
    indicators: [
      { value: 'automated-decision-making', label: 'Automated decision-making with legal or significant effects (e.g. loan approval or hiring with no human review)' },
      { value: 'profiling-significant', label: 'Profiling that produces legal or significant effects' },
    ],
  },
  {
    id: 'novelTechnology',
    title: 'Novel technologies',
    summary: 'Technology whose privacy impact is still hard to predict.',
    icon: Cpu,
    indicators: [
      { value: 'tech-ai', label: 'Artificial intelligence (AI)' },
      { value: 'tech-ml', label: 'Machine learning (ML)' },
      { value: 'tech-facial-recognition', label: 'Facial recognition' },
    ],
  },
  {
    id: 'behavioralTracking',
    title: 'Behavioral tracking',
    summary: 'Monitoring what people do or prefer.',
    icon: Eye,
    indicators: [
      { value: 'tracking-targeted-ads', label: 'Targeted advertising' },
      { value: 'tracking-preference-analytics', label: 'Preference or behavior analytics' },
    ],
  },
  {
    id: 'npcMandate',
    title: 'NPC mandate',
    summary: 'Requirements set by National Privacy Commission issuances.',
    icon: Gavel,
    indicators: [
      ...NPC_ISSUANCES,
      { value: 'npc-other-mandate', label: 'An NPC issuance requires a PIA for this processing (check the latest circulars and advisories)' },
    ],
  },
]