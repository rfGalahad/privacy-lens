import { CheckCircle2, Clock, Loader2, PencilLine, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

import  Alert, { type AlertProps } from '@/components/feedback/Alert';
import { formatDate } from '@/utils/date';
import { Badge } from '@/components/ui';

import { RISK_LEVEL_STYLES } from '../../constants/riskLevel';
import type { PIADetail } from '@/lib/supabase/pia';


type BannerConfig = Pick<AlertProps, 'variant' | 'icon' | 'title' | 'children'>;

const getBanner = (pia: PIADetail): BannerConfig => {
  switch (pia.status) {
    case 'draft':
      return {
        variant: 'neutral',
        icon: PencilLine,
        title: 'Draft',
        children: (
          <>
            This PIA has not been submitted. Finish the form to get your preliminary assessment.{' '}
            <Link to="/pia/new" className="font-semibold text-accent hover:underline">
              Continue editing
            </Link>
          </>
        ),
      };

    case 'in_review':
      return {
        variant: 'info',
        icon: Clock,
        title: 'Under review',
        children:
          'Your PIA is currently being reviewed by our team. We are evaluating the submitted information, identifying potential privacy risks, and preparing findings and recommendations. You will be notified once the review is completed.',
      };

    case 'pending_review':
      return {
        variant: 'info',
        icon: Clock,
        title: 'Submitted for review',
        children:
          'Our team will review your PIA within 1 to 3 business days. Detailed findings and recommendations will appear here after the review.',
      };

    case 'submitted':
      return {
        variant: 'info',
        icon: Loader2,
        title: 'Submitted',
        children:
          'Your PIA has been received and is being analyzed. Your preliminary assessment will appear here shortly.',
      };

    case 'deleted':
      return {
        variant: 'error',
        icon: Trash2,
        title: 'Deleted',
        children: 'This PIA has been deleted.',
      };

    case 'review_completed':
      return {
        variant: 'success',
        icon: CheckCircle2,
        title: `Review completed${pia.finalizedAt ? ` on ${formatDate(pia.finalizedAt)}` : ''}`,
        children: (
          <span className="flex flex-wrap items-center gap-2">
            Final risk level:
            {pia.finalLevel && (
              <Badge {...RISK_LEVEL_STYLES[pia.finalLevel].badge} className="uppercase">
                {RISK_LEVEL_STYLES[pia.finalLevel].label}
              </Badge>
            )}
            {pia.levelJustification && <span>{pia.levelJustification}</span>}
          </span>
        ),
      };
  }
};

export const StatusBanner = ({ pia }: { pia: PIADetail }) => <Alert {...getBanner(pia)} />;