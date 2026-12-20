import type { DropdownOption } from '@/components/ui/ComboBox'

export const DEPARTMENT_OPTIONS: DropdownOption[] = [
  { label: 'Information Technology', value: 'it' },
  { label: 'Human Resources', value: 'hr' },
  { label: 'Finance', value: 'finance' },
  { label: 'Legal & Compliance', value: 'legal' },
  { label: 'Marketing', value: 'marketing' },
  { label: 'Operations', value: 'operations' },
  { label: 'Customer Support', value: 'customer-support' },
]

export const DATA_CATEGORY_OPTIONS = [
  {
    label: 'Personal Information',
    value: 'personal',
    description: 'Information that identifies a person, or can be used to identify them.',
    examples: ['Name', 'Contact number', 'Email address', 'Home address'],
  },
  {
    label: 'Sensitive Personal Information',
    value: 'sensitive',
    description: 'Information that could cause serious harm or discrimination if exposed.',
    examples: ['Government-issued IDs', 'Biometric profile', 'Financial records', 'Health records'],
  },
  {
    label: 'Privileged Information',
    value: 'privileged',
    description: 'Communications protected from disclosure by law.',
    examples: [
      'Lawyer-client communications',
      'Doctor-patient communications',
      'Communications between spouses',
    ],
  },
  { label: 'N/A', value: 'na' },
];

export const VULNERABLE_GROUP_OPTIONS = [
  { label: 'Minors', value: 'minors' },
  { label: 'Elderly', value: 'elderly' },
  { label: 'PWDs', value: 'pwds' },
  { label: 'Marginalized Communities', value: 'marginalized' },
  { label: 'None', value: 'none' },
]

export const DATA_SUBJECT_OPTIONS = [
  { label: 'Customers', value: 'customers' },
  { label: 'Employees', value: 'employees' },
  { label: 'Students', value: 'students' },
  { label: 'Applicants', value: 'applicants' },
  { label: 'Suppliers / Partners', value: 'suppliers_partners' },
  { label: 'Others', value: 'others' },
  { label: 'N/A', value: 'na' },
]

export const LEGAL_BASIS_OPTIONS = [
  { label: 'Consent of the data subject', value: 'consent' },
  { label: 'Performance of a contract', value: 'contract_performance' },
  { label: 'Compliance with legal obligation', value: 'legal_obligation' },
  { label: 'Legitimate interests of the organization', value: 'legitimate_interests' },
  { label: 'Public task / exercise of official authority', value: 'public_task' },
  { label: 'Others', value: 'others' },
  { label: 'N/A', value: 'na' },
]

export const STORAGE_LOCATION_OPTIONS = [
  { label: 'On-premise servers', value: 'on_premise' },
  { label: 'Cloud-based systems', value: 'cloud' },
  { label: 'Third-party platforms', value: 'third_party' },
  { label: 'Others', value: 'others' },
  { label: 'N/A', value: 'na' },
]

export const DISPOSAL_METHOD_OPTIONS = [
  { label: 'Secure deletion', value: 'secure_deletion' },
  { label: 'Anonymization', value: 'anonymization' },
  { label: 'Physical destruction', value: 'physical_destruction' },
  { label: 'Others', value: 'others' },
  { label: 'N/A', value: 'na' },
]

export const PRIVACY_RISK_OPTIONS = [
  { label: 'Unauthorized access', value: 'Unauthorized access to personal data' },
  { label: 'Data breach or leakage', value: 'Data breach or leakage of personal data' },
  { label: 'Excessive data collection', value: 'Excessive collection of personal data beyond what is necessary' },
  { label: 'Use beyond stated purpose', value: 'Use of personal data beyond the stated purpose' },
  { label: 'Retention beyond necessity', value: 'Retention of personal data longer than necessary' },
  { label: 'Inaccurate or outdated data', value: 'Inaccurate or outdated personal data' },
  { label: 'Unauthorized disclosure to third parties', value: 'Unauthorized disclosure or sharing with third parties' },
  { label: 'Insecure cross-border transfer', value: 'Insecure transfer of personal data outside the country' },
  { label: 'Insider misuse', value: 'Misuse of personal data by internal staff' },
  { label: 'Loss or destruction of data', value: 'Accidental loss, alteration or destruction of personal data' },
  { label: 'Insufficient data subject rights handling', value: 'Inability to honor data subject rights (access, correction, erasure)' },
  { label: 'Lack of transparency', value: 'Lack of transparency or notice to data subjects' },
]

export const RISK_CONTROL_SUGGESTIONS: Record<string, string[]> = {
  'Unauthorized access': [
    'Role-based access control with least privilege',
    'Multi-factor authentication',
    'Periodic access rights review',
  ],
  'Data breach or leakage': [
    'Encryption of data at rest and in transit',
    'Data loss prevention and monitoring tools',
    'Documented breach response and notification procedure',
  ],
  'Excessive data collection': [
    'Data minimization review of all collected fields',
    'Remove or make optional any non-essential data fields',
  ],
  'Use beyond stated purpose': [
    'Purpose limitation policy with documented approved uses',
    'Approval process for any new use of the data',
  ],
  'Retention beyond necessity': [
    'Retention schedule with automated deletion or archiving',
    'Periodic data disposal audit',
  ],
  'Inaccurate or outdated data': [
    'Data validation at point of entry',
    'Periodic data accuracy review and update process',
  ],
  'Unauthorized disclosure to third parties': [
    'Data sharing or processing agreements with all recipients',
    'Third-party due diligence before sharing',
    'Log and approve all external disclosures',
  ],
  'Insecure cross-border transfer': [
    'Transfer agreement with appropriate safeguards',
    'Encryption of data during transfer',
    'Assessment of the destination country’s data protection level',
  ],
  'Insider misuse': [
    'Audit logging of access to personal data',
    'Confidentiality agreements for staff',
    'Regular privacy and security awareness training',
  ],
  'Loss or destruction of data': [
    'Regular backups with restoration testing',
    'Disaster recovery and business continuity plan',
  ],
  'Insufficient data subject rights handling': [
    'Documented procedure for access, correction and erasure requests',
    'Designated contact for data subject requests',
  ],
  'Lack of transparency': [
    'Privacy notice provided at the point of collection',
    'Consent and notice records kept up to date',
  ],
}