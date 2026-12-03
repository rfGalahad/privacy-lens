import { useMemo, useState, type CSSProperties } from 'react';
import { Check, ListChecks, Pencil, RotateCw, X } from 'lucide-react';

import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  Badge,
  Button,
  SectionCard,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import type { BadgeColor } from '@/components/ui/Badge';

import type { ReviewListProps, ReviewRecommendation } from '../../types/review';
import { PRIORITY_ORDER, RISK_LEVEL_STYLES } from '../../constants/riskLevel';
import { RECOMMENDATION_FIELDS } from '../../constants/reviewFields';
import { AddItem } from '../review/ReviewItemShell';

//-----------------------------------------------------------
// META + DECISION BADGE
// Same as in RiskList / GapList: worth extracting to shared files.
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

type Decision = ReviewRecommendation['decision'];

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
// RECOMMENDATION LIST
//-----------------------------------------------------------

export const RecommendationList = ({
  items,
  mode,
  actions,
}: ReviewListProps<ReviewRecommendation>) => {
  const isReview = mode === 'review';

  const sorted = useMemo(() => {
    const shown = isReview ? items : items.filter((i) => i.decision !== 'rejected');
    return [...shown].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
  }, [items, isReview]);

  const [initialIds] = useState(() => new Set(items.map((i) => i.id)));
  

  return (
    <SectionCard
      icon={ListChecks}
      title="Recommendations"
      description={`${sorted.length} ${sorted.length === 1 ? 'recommendation' : 'recommendations'}`}
      enterDelay={100}
      revealOnScroll
    >
      {sorted.length === 0 ? (
        <p className="py-2 text-sm text-text-muted">
          {isReview
            ? 'No recommendations yet. Add one below.'
            : 'No recommendations were included in this review.'}
        </p>
      ) : (
        <ItemGroup variant="divided">
          {sorted.map((rec, index) => {
            const isInitial = initialIds.has(rec.id);
            const priority = RISK_LEVEL_STYLES[rec.priority];
            const isRejected = rec.decision === 'rejected';
            const isAccepted = rec.decision === 'accepted';

            return (
              <Item
                key={rec.id}
                variant="stacked"
                className={cn('enter-row flex flex-col gap-3', isRejected && 'opacity-70')}
                style={{
                  '--enter-delay': isInitial ? `${100 + Math.min(index, 6) * 50}ms` : '0ms',
                } as CSSProperties}
              >
                <ItemContent className="gap-2">
                  {/* Primary: priority + the action to take */}
                  <div className="flex items-start gap-2.5">
                    <Badge {...priority.badge} dot className="mt-px w-auto shrink-0">
                      {priority.label} priority
                    </Badge>
                    <h3
                      className={cn(
                        'min-w-0 flex-1 text-sm font-semibold leading-snug',
                        isRejected
                          ? 'text-text-muted line-through decoration-text-muted/50'
                          : 'text-text-primary',
                      )}
                    >
                      {rec.action}
                    </h3>
                    {(!isReview || rec.decision === 'edited' || isRejected) && (
                      <DecisionBadge decision={rec.decision} />
                    )}
                  </div>

                  {/* Secondary: what it addresses and how much work it is */}
                  <dl className="flex flex-wrap items-center gap-y-1 divide-x divide-border text-xs">
                    <MetaField label="Addresses" value={rec.relatedRisk} muted={isRejected} />
                    <MetaField label="Effort" value={rec.effort} capitalize muted={isRejected} />
                  </dl>
                </ItemContent>

                {isReview && actions && (
                  <ItemActions className="flex justify-end gap-1.5 sm:shrink-0">
                    {isRejected ? (
                      <Button
                        variant="text"
                        size="sm"
                        label="Restore"
                        prefixIcon={RotateCw}
                        aria-label={`Restore recommendation: ${rec.action}`}
                        onClick={() => actions.decide(rec.id, 'pending')}
                      />
                    ) : (
                      <>
                        <Button
                          variant="text"
                          size="sm"
                          label="Reject"
                          prefixIcon={X}
                          aria-label={`Reject recommendation: ${rec.action}`}
                          onClick={() => actions.decide(rec.id, 'rejected')}
                        />
                        <Button
                          variant={isAccepted ? 'filled' : 'outlined'}
                          size="sm"
                          color="accent"
                          label={isAccepted ? 'Accepted' : 'Accept'}
                          prefixIcon={Check}
                          aria-pressed={isAccepted}
                          aria-label={`Accept recommendation: ${rec.action}`}
                          onClick={() =>
                            actions.decide(rec.id, isAccepted ? 'pending' : 'accepted')
                          }
                        />
                      </>
                    )}
                  </ItemActions>
                )}
              </Item>
            );
          })}
        </ItemGroup>
      )}

      {isReview && actions && (
        <div className={cn(sorted.length > 0 && 'mt-4 border-t border-border pt-4')}>
          <AddItem
            label="Add recommendation"
            fields={RECOMMENDATION_FIELDS}
            onAdd={actions.add}
          />
        </div>
      )}
    </SectionCard>
  );
};