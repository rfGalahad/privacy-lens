import { ArrowUpRight, Building2, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Badge } from '@/components/ui';
import { formatDate } from '@/utils/date';
import type { PIAListRow } from '@/lib/supabase/pia';

import { RiskSummary } from './RiskSummary';
import { getPIAStatus } from '../../constants/piaStatus';
import { usePIADetailPath } from '../../hooks/usePIADetailPath';


export const PIAGridCard = ({ pia }: { pia: PIAListRow }) => {

  const detailTo = usePIADetailPath();
  const { label, color, icon: Icon } = getPIAStatus(pia.status);

  return (
    <Link
      to={detailTo(pia.id)}
      className="group/card flex flex-col gap-4 rounded-md border border-border bg-surface p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-border-2 hover:bg-surface hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring active:translate-y-0 active:shadow-sm motion-reduce:transition-none motion-reduce:hover:transform-none"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="inline-flex min-w-0 items-center gap-1 text-base font-semibold text-text-primary transition-colors group-hover/card:text-accent motion-reduce:transition-none">
          <span className="truncate">{pia.projectName}</span>
          <ArrowUpRight
            aria-hidden
            className="h-4 w-4 shrink-0 -translate-x-1 opacity-0 transition-all group-hover/card:translate-x-0 group-hover/card:opacity-100 group-focus-visible/card:translate-x-0 group-focus-visible/card:opacity-100 motion-reduce:transition-none [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100"
          />
        </h3>

        <Badge color={color} size="md" leftIcon={<Icon />} className="shrink-0">
          {label}
        </Badge>
      </div>

      <div className="flex flex-col gap-1.5 text-sm text-text-secondary">
        <span className="flex items-center gap-2">
          <Building2 aria-hidden className="h-4 w-4" />
          {pia.department}
        </span>
        <span className="flex items-center gap-2">
          <CalendarDays aria-hidden className="h-4 w-4" />
          Updated {formatDate(pia.updatedAt)}
        </span>
      </div>

      <div className="mt-auto border-t border-border pt-3">
        <RiskSummary pia={pia} />
      </div>
    </Link>
  );
};