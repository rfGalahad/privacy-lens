import { useMemo, useState, type CSSProperties } from 'react';
import { Check, Pencil, RotateCw, SearchX, X } from 'lucide-react';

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

import type { ReviewGap, ReviewListProps } from '../../types/review';
import { GAP_FIELDS } from '../../constants/reviewFields';
import { AddItem } from '../review/ReviewItemShell';

//-----------------------------------------------------------
// DECISION BADGE
// Same as in RiskList: consider extracting to a shared file.
//-----------------------------------------------------------

type Decision = ReviewGap['decision'];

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
// GAP LIST
//-----------------------------------------------------------

export const GapList = ({ items, mode, actions }: ReviewListProps<ReviewGap>) => {

  const isReview = mode === 'review';
  const canEdit = isReview && !!actions;

  const shown = useMemo(
    () => (isReview ? items : items.filter((i) => i.decision !== 'rejected')),
    [items, isReview],
  );

  const [initialIds] = useState(() => new Set(items.map((i) => i.id)));
  

  return (
    <SectionCard
      icon={SearchX}
      title="Gaps Found"
      description={`${shown.length} ${shown.length === 1 ? 'gap' : 'gaps'}`}
      enterDelay={100}
      revealOnScroll
    >
      {shown.length === 0 ? (
        <p className="py-2 text-sm text-text-muted">
          {canEdit ? 'No gaps found yet. Add one below.' : 'No gaps were included in this review.'}
        </p>
      ) : (
        <ItemGroup variant="divided">
          {shown.map((gap, index) => {
            const isInitial = initialIds.has(gap.id);
            const isRejected = gap.decision === 'rejected';
            const isAccepted = gap.decision === 'accepted';

            return (
              <Item
                key={gap.id}
                variant="stacked"
                className={cn('enter-row flex flex-col gap-3', isRejected && 'opacity-70')}
                style={{
                  '--enter-delay': isInitial ? `${100 + Math.min(index, 6) * 50}ms` : '0ms',
                } as CSSProperties}
              >
                {/* Primary: where the gap is. Secondary: what's missing. */}
                <ItemContent className="gap-1">
                  <div className="flex items-start gap-2.5">
                    <h3
                      className={cn(
                        'min-w-0 text-sm font-semibold leading-snug',
                        isRejected
                          ? 'text-text-muted line-through decoration-text-muted/50'
                          : 'text-text-primary',
                      )}
                    >
                      {gap.section}
                    </h3>
                    {(!isReview || gap.decision === 'edited' || isRejected) && (
                      <DecisionBadge decision={gap.decision} />
                    )}
                  </div>
                  <p
                    className={cn(
                      'max-w-prose text-sm leading-relaxed',
                      isRejected ? 'text-text-muted' : 'text-text-secondary',
                    )}
                  >
                    {gap.issue}
                  </p>
                </ItemContent>

                {isReview && actions && (
                  <ItemActions className="flex justify-end gap-1.5 sm:shrink-0">
                    {isRejected ? (
                      <Button
                        variant="text"
                        size="sm"
                        label="Restore"
                        prefixIcon={RotateCw}
                        aria-label={`Restore gap: ${gap.section}`}
                        onClick={() => actions.decide(gap.id, 'pending')}
                      />
                    ) : (
                      <>
                        <Button
                          variant="text"
                          size="sm"
                          label="Reject"
                          prefixIcon={X}
                          aria-label={`Reject gap: ${gap.section}`}
                          onClick={() => actions.decide(gap.id, 'rejected')}
                        />
                        <Button
                          variant={isAccepted ? 'filled' : 'outlined'}
                          size="sm"
                          color="accent"
                          label={isAccepted ? 'Accepted' : 'Accept'}
                          prefixIcon={Check}
                          aria-pressed={isAccepted}
                          aria-label={`Accept gap: ${gap.section}`}
                          onClick={() =>
                            actions.decide(gap.id, isAccepted ? 'pending' : 'accepted')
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
        <div className={cn(shown.length > 0 && 'mt-4 border-t border-border pt-4')}>
          <AddItem label="Add gap" fields={GAP_FIELDS} onAdd={actions.add} />
        </div>
      )}
    </SectionCard>
  );
};