import { useState } from 'react';
import { Check, CreditCard } from 'lucide-react';

import { SectionCard } from '@/components/ui/SectionCard';
import Alert from '@/components/feedback/Alert';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useSubscription } from '@/features/subscription/hooks/useSubscription';
import { useSubscriptionActions } from '@/features/subscription/hooks/useSubscriptionActions';
import { getSubscriptionStatus } from '@/features/subscription/constants/subscriptionStatus';
import { getFeatureLabel } from '@/features/subscription/constants/subscriptionFeatures';


const DateText = ({ iso }: { iso: string }) => (
  <span className="font-medium text-text-primary">
    {new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })}
  </span>
);

export const SubscriptionSection = () => {

  const { 
    subscription, 
    loading, 
    error 
  } = useSubscription();
  
  const { 
    cancel, 
    resume, 
    isCancelling, 
    isResuming, 
    busy, 
    notice, 
    clearNotice 
  } = useSubscriptionActions();
  
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const status = subscription ? getSubscriptionStatus(subscription.status) : null;
  const StatusIcon = status?.icon;

  return (
    <SectionCard icon={CreditCard} title="Subscription">
      {loading && <div className="h-32 animate-pulse rounded-sm bg-hover" />}

      {error && (
        <Alert variant="error">
          {error instanceof Error ? error.message : 'Failed to load subscription.'}
        </Alert>
      )}

      {!loading && !error && !subscription && (
        <Alert variant="info">No subscription is linked to this account.</Alert>
      )}

      {subscription && status && StatusIcon && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-text-secondary">Current plan</p>
              <p className="text-lg font-semibold capitalize text-text-primary">
                {subscription.planName || 'Unknown plan'}
              </p>
            </div>
            <Badge color={status.color}>
              <StatusIcon className="h-3.5 w-3.5" />
              {status.label}
            </Badge>
          </div>

          <p className="text-sm text-text-secondary">
            {subscription.expiresAt && status.dateLabel ? (
              <>
                {status.dateLabel} <DateText iso={subscription.expiresAt} />
              </>
            ) : (
              status.note
            )}
          </p>

          {subscription.plan === null && (
            <Alert variant="warning">
              We don’t recognise this plan, so some features may be unavailable. Please contact
              support.
            </Alert>
          )}

          {subscription.features.length > 0 && (
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {subscription.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm text-text-primary">
                  <Check className="h-4 w-4 shrink-0 text-success" />
                  {getFeatureLabel(feature)}
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
            {subscription.status === 'active' && !confirmingCancel && (
              <>
                <Button
                  size="md"
                  label="Change plan"
                  onClick={() => { /* navigate to pricing / open plan picker */ }}
                />
                <Button
                  size="md"
                  variant="text"
                  label="Cancel subscription"
                  onClick={() => { clearNotice(); setConfirmingCancel(true); }}
                />
              </>
            )}

            {subscription.status === 'active' && confirmingCancel && (
              <div className="flex w-full flex-col gap-3">
                <Alert variant="warning">
                  You’ll keep access until the end of your current billing period.
                </Alert>
                <div className="flex gap-3">
                  <Button
                    size="md"
                    label={isCancelling ? 'Cancelling…' : 'Yes, cancel'}
                    disabled={busy}
                    onClick={() =>
                      cancel(subscription.subscriptionId)
                        .then(() => setConfirmingCancel(false))
                        .catch(() => {})
                    }
                  />
                  <Button
                    size="md"
                    variant="text"
                    label="Keep subscription"
                    disabled={busy}
                    onClick={() => setConfirmingCancel(false)}
                  />
                </div>
              </div>
            )}

            {subscription.status === 'cancelled' && (
              <Button
                size="md"
                label={isResuming ? 'Resuming…' : 'Resume subscription'}
                disabled={busy}
                onClick={() => resume(subscription.subscriptionId).catch(() => {})}
              />
            )}

            {subscription.status === 'expired' && (
              <Button
                size="md"
                label="Renew subscription"
                onClick={() => { /* navigate to pricing */ }}
              />
            )}
          </div>

          {notice && <Alert variant={notice.type}>{notice.text}</Alert>}
        </div>
      )}
    </SectionCard>
  );
};