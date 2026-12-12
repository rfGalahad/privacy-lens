import type { CSSProperties } from 'react';
import { Info, Sparkles } from 'lucide-react';

import type { PIAAnalysis } from '@/lib/supabase/pia';
import { Badge, SectionCard } from '@/components/ui';
import Alert from '@/components/feedback/Alert';

import { RISK_LEVEL_ORDER, RISK_LEVEL_STYLES } from '../../constants/riskLevel';


export const AIAssessmentCard = ({ analysis }: { analysis: PIAAnalysis }) => {

  const { level: computedLevel, result } = analysis;
  const aiLevel = result.suggestedRiskLevel;
  const differs = aiLevel !== computedLevel;
  const aiIsHigher = RISK_LEVEL_ORDER.indexOf(aiLevel) > RISK_LEVEL_ORDER.indexOf(computedLevel);

  const METRICS = [
    { label: 'Likelihood', value: result.likelihood },
    { label: 'Impact', value: result.impact },
    { label: 'Residual risk', value: result.residualRiskLevel },
  ];

  return (
    <SectionCard 
      icon={Sparkles} 
      title="PDG Assessment" 
      actions={
        <Badge {...RISK_LEVEL_STYLES[aiLevel].badge} className="uppercase">
          {aiLevel}
        </Badge>
      }
      enterDelay={60}
    >
      <p className="text-sm leading-relaxed text-text-primary">{result.summary}</p>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
        {METRICS.map(({ label, value }, index) => (
          <Badge
            key={label}
            className="enter-pop"
            style={{ '--enter-delay': `${200 + index * 70}ms` } as CSSProperties}
          >
            <span className="text-text-muted">{label}</span>
            <span className="capitalize text-text-primary">{value}</span>
          </Badge>
        ))}
      </div>

      {differs && (
        <div className="enter-row mt-4" style={{ '--enter-delay': '400ms' } as CSSProperties}>
          <Alert 
            variant="warning" 
            icon={Info} 
            className="mt-4"
          >
            The AI rated this <strong>{aiLevel}</strong>, while the computed score is{' '}
            <strong>{computedLevel}</strong>.
            {aiIsHigher
              ? " The AI found risks that the form's answers alone don't capture. Our team will review the details."
              : ' The AI found fewer concerns than the rules-based score suggests. Our team will review both.'}
          </Alert>
        </div>
      )}
    </SectionCard>
  );
};