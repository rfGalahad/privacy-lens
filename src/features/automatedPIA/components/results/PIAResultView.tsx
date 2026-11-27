import type { CSSProperties } from 'react';
import { Clock } from 'lucide-react';

import Alert from '@/components/feedback/Alert';
import type { PIAAnalysis } from '@/lib/supabase/pia';

import { AIAssessmentCard } from './AIAssessmentCard';
import { ComputedScoreCard } from './ComputedScoreCard';


export const PIAResultView = ({ analysis }: { analysis: PIAAnalysis }) => (
  <div className="flex flex-col gap-6">
    <div className="enter-row" style={{ '--enter-delay': '0ms' } as CSSProperties}>
      <Alert variant="info" title="Submitted for review" icon={Clock}>
        Our team will review your PIA within 1 to 3 business days. The detailed
        findings and recommendations will be sent to you after the review. The
        results below are an automated preliminary assessment.
      </Alert>
    </div>

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <ComputedScoreCard analysis={analysis} />
      <AIAssessmentCard analysis={analysis} />
    </div>
  </div>
);