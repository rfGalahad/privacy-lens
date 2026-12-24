import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, History, Inbox } from 'lucide-react';

import {
  Badge,
  Button,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  SectionCard,
} from '@/components/ui';
import type { ActivityLog } from '@/lib/supabase/activityLog';
import { formatDate, formatRelative } from '@/utils/date';
import { getActivityEvent } from '@/features/activityLog/activityEvent';

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const DEFAULT_LIMIT = 5;
const ROW_CLASS = '-mx-2 -my-1 flex min-w-0 flex-1 items-start justify-between gap-3 rounded-md px-2 py-1';

const getEventHref = (event: ActivityLog): string | null =>
  event.targetId ? `/users/pias/${event.targetId}` : null;

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const RecentActivityWidget = ({
  data,
  limit = DEFAULT_LIMIT,
}: {
  data: ActivityLog[];
  limit?: number;
}) => {
  const visible = data.slice(0, limit);
  const hasMore = data.length > limit;

  return (
    <SectionCard
      icon={History}
      title="Recent Activity"
      actions={
        hasMore ? (
          <Button size="sm" variant="text" label="View all" to="/users/pias" />
        ) : undefined
      }
    >
      {data.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <Inbox aria-hidden className="h-6 w-6 text-text-muted" />
          <p className="text-sm text-text-secondary">No recent activity.</p>
        </div>
      ) : (
        <ItemGroup className="gap-0">
          {visible.map((event, index) => {
            
            const { label, color, icon: Icon } = getActivityEvent(event.type);
            const href = getEventHref(event);
            const isLast = index === visible.length - 1;

            const body = (
              <div className="min-w-0">
                <span className="sr-only">{label}: </span>
                <ItemTitle className="truncate underline-offset-4 group-hover/link:underline group-focus-visible/link:underline">
                  {event.targetLabel ?? label}
                </ItemTitle>
                <ItemDescription className="mt-0.5">
                  {event.action.toUpperCase()}
                </ItemDescription>
                <ItemDescription className="mt-0.5 tabular-nums text-text-muted">
                  <time dateTime={event.createdAt} title={formatDate(event.createdAt)}>
                    {formatRelative(event.createdAt)}
                  </time>
                </ItemDescription>
              </div>
            );

            return (
              <li
                key={event.id}
                data-slot="item"
                className="enter-row group/event relative flex gap-3 pb-4 last:pb-0"
                style={{ '--enter-delay': `${60 + index * 50}ms` } as CSSProperties}
              >
                {/* Timeline connector to the next event */}
                {!isLast && (
                  <span
                    aria-hidden
                    className="absolute bottom-1 left-3 top-7 w-px -translate-x-1/2 bg-border"
                  />
                )}

                <Badge
                  aria-hidden
                  variant="soft"
                  color={color}
                  shape="rounded"
                  leftIcon={<Icon />}
                  className="relative size-6 shrink-0 justify-center p-0! rounded-sm!"
                />

                {href ? (
                  <Link
                    to={href}
                    className={`group/link ${ROW_CLASS} transition-colors hover:bg-surface focus-visible:bg-surface focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none`}
                  >
                    {body}
                    <ArrowUpRight
                      aria-hidden
                      className="mt-0.5 h-4 w-4 shrink-0 -translate-x-1 text-text-muted opacity-0 transition-all group-hover/link:translate-x-0 group-hover/link:opacity-100 group-focus-visible/link:translate-x-0 group-focus-visible/link:opacity-100 motion-reduce:transition-none [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100"
                    />
                  </Link>
                ) : (
                  <div className={ROW_CLASS}>{body}</div>
                )}
              </li>
            );
          })}
        </ItemGroup>
      )}
    </SectionCard>
  );
};