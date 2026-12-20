import type { PIAAnalysis, RiskLevel } from '@/lib/supabase/pia';

import type { ReviewedResult } from '../../types/review';
import type { ApprovalSignOffValues } from '../../schema/approvalSignOffSchema';

export interface PIAReportData {
  projectName: string;
  department: string;
  dateOfAssessment: string;
  responsibleOfficerName: string;
  signOffs: ApprovalSignOffValues;
  computed: Pick<PIAAnalysis, 'score' | 'level' | 'breakdown'>;
  aiLevel: RiskLevel;
  review: ReviewedResult;
  finalLevel: RiskLevel;
  levelJustification: string;
  finalizedAt: string; // formatted date
}