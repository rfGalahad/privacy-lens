import { useMemo, useState, type CSSProperties } from 'react';
import { AlertTriangle, Check, Pencil, RotateCw, X } from 'lucide-react';

import {
  Item,
  ItemActions,
  ItemContent,
  ItemFooter,
  ItemGroup,
  Badge,
  SectionCard,
  Button,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import type { BadgeColor } from '@/components/ui/Badge';

import type { ReviewListProps, ReviewRisk } from '../../types/review';
import { RISK_LEVEL_ORDER, RISK_LEVEL_STYLES } from '../../constants/riskLevel';
import { RISK_FIELDS } from '../../constants/reviewFields';
import { AddItem } from '../review/ReviewItemShell';

//-----------------------------------------------------------
// META
//-----------------------------------------------------------

const MetaField = ({ label, value, capitalize, muted }: {
  label: string;
  value: string;
  capitalize?: boolean;
  muted?: boolean;
}) => (
  <div className="flex items-baseline gap-1.5 px-3 first:pl-0 last:pr-0">
    <dt className="text-text-muted">{label}</dt>
    <dd
      className={cn(
        'font-medium',
        muted ? 'text-text-muted' : 'text-text-secondary',
        capitalize && 'capitalize',
      )}
    >
      {value}
    </dd>
  </div>
);

//-----------------------------------------------------------
// DECISION BADGE
//-----------------------------------------------------------

type Decision = ReviewRisk['decision'];

const DECISION_BADGE: Record<
  Exclude<Decision, 'pending'>,
  { color: BadgeColor; icon: React.ReactNode; label: string }
> = {
  accepted: { color: 'success', icon: <Check />, label: 'Accepted' },
  edited: { color: 'info', icon: <Pencil />, label: 'Edited' },
  rejected: { color: 'neutral', icon: <X />, label: 'Rejected' },
};

const DecisionBadge = ({ decision }: { decision: Decision }) => {
  if (decision === 'pending') return null;
  const { color, icon, label } = DECISION_BADGE[decision];

  return (
    <Badge size="sm" variant="outline" color={color} leftIcon={icon} className="shrink-0">
      {label}
    </Badge>
  );
};

//-----------------------------------------------------------
// RISK LIST
//-----------------------------------------------------------

export const RiskList = ({ 
  items, 
  mode, 
  actions 
}: ReviewListProps<ReviewRisk>) => {

  const isReview = mode === 'review';

  const sorted = useMemo(() => {
    const shown = isReview ? items : items.filter((i) => i.decision !== 'rejected');
    return [...shown].sort(
      (a, b) => RISK_LEVEL_ORDER.indexOf(b.level) - RISK_LEVEL_ORDER.indexOf(a.level),
    );
  }, [items, isReview]);

  const [initialIds] = useState(() => new Set(items.map((i) => i.id)));


  return (
    <SectionCard
      icon={AlertTriangle}
      title="Identified Risks"
      description={`${sorted.length} ${sorted.length === 1 ? 'risk' : 'risks'}`}
      enterDelay={100}
      revealOnScroll
    >
      {sorted.length === 0 ? (
        <p className="py-2 text-sm text-text-muted">
          {isReview ? 'No risks identified yet. Add one below.' : 'No risks were included in this review.'}
        </p>
      ) : (
        <ItemGroup variant="divided">
          {sorted.map((risk, index) => {
            const isInitial = initialIds.has(risk.id);
            const level = RISK_LEVEL_STYLES[risk.level];
            const isRejected = risk.decision === 'rejected';
            const isAccepted = risk.decision === 'accepted';

            return (
              <Item
                key={risk.id}
                variant="stacked"
                className={cn('enter-row flex flex-col gap-3', isRejected && 'opacity-70')}
                style={{
                  '--enter-delay': isInitial ? `${100 + Math.min(index, 6) * 50}ms` : '0ms',
                } as CSSProperties}
              >
                {/* Primary: what the risk is, and how severe it is */}
                <ItemContent className="gap-1.5">
                  <div className="flex items-start gap-2.5">
                    <Badge
                      {...level.badge}
                      dot
                      className="mt-px w-auto shrink-0"
                    >
                      {level.label}
                    </Badge>
                    <h3
                      className={cn(
                        'min-w-0 flex-1 text-sm font-semibold leading-snug',
                        isRejected
                          ? 'text-text-muted line-through decoration-text-muted/50'
                          : 'text-text-primary',
                      )}
                    >
                      {risk.risk}
                    </h3>
                    {/* Status lives with the title in both modes, so the action area stays focused on actions */}
                    {(!isReview || risk.decision === 'edited' || isRejected) && (
                      <DecisionBadge decision={risk.decision} />
                    )}
                  </div>

                  {/* Secondary: why */}
                  <p
                    className={cn(
                      'max-w-prose text-sm leading-relaxed',
                      isRejected ? 'text-text-muted' : 'text-text-secondary',
                    )}
                  >
                    {risk.justification}
                  </p>
                </ItemContent>

                {/* Tertiary: metadata on the left, decision actions on the right */}
                <ItemFooter className="mt-0 gap-y-3">
                  <dl className="flex flex-wrap items-center gap-y-1 divide-x divide-border text-xs">
                    <MetaField label="Section" value={risk.section} muted={isRejected} />
                    <MetaField label="Likelihood" value={risk.likelihood} capitalize muted={isRejected} />
                    <MetaField label="Impact" value={risk.impact} capitalize muted={isRejected} />
                  </dl>

                  {isReview && (
                    <ItemActions className="ml-auto gap-1.5">
                      {isRejected ? (
                        <Button
                          variant="text"
                          size="sm"
                          label="Restore"
                          prefixIcon={RotateCw}
                          aria-label={`Restore risk: ${risk.risk}`}
                          onClick={() => actions.decide(risk.id, 'pending')}
                        />
                      ) : (
                        <>
                          <Button
                            variant="text"
                            size="sm"
                            label="Reject"
                            prefixIcon={X}
                            aria-label={`Reject risk: ${risk.risk}`}
                            onClick={() => actions.decide(risk.id, 'rejected')}
                          />
                          <Button
                            variant={isAccepted ? 'filled' : 'outlined'}
                            size="sm"
                            color="accent"
                            label={isAccepted ? 'Accepted' : 'Accept'}
                            prefixIcon={Check}
                            aria-pressed={isAccepted}
                            aria-label={`Accept risk: ${risk.risk}`}
                            onClick={() =>
                              actions.decide(risk.id, isAccepted ? 'pending' : 'accepted')
                            }
                          />
                        </>
                      )}
                    </ItemActions>
                  )}
                </ItemFooter>
              </Item>
            );
          })}
        </ItemGroup>
      )}

      {isReview && (
        <div className={cn(sorted.length > 0 && 'mt-4 pt-4 border-t border-border')}>
          <AddItem label="Add risk" fields={RISK_FIELDS} onAdd={actions.add} />
        </div>
      )}
    </SectionCard>
  );
};