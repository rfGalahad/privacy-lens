import type { RiskLevel } from '@/lib/supabase/pia';

export interface PIACertificateData {
  certificateNumber: string;
  verifyUrl: string;
  organization: string;
  projectName: string;
  dateOfAssessment: string;
  finalizedAt: string;
  issuedAt: string;
  finalLevel: RiskLevel;
  computedScore: number;
  riskCount: number;
  gapCount: number;
  recommendationCount: number;
}