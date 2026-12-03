import { useMemo, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ListTodo, UserRound } from 'lucide-react';

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  Badge,
  SectionCard,
  ItemActions
} from '@/components/ui';
import { getDepartment } from '@/features/automatedPIA/constants/departments';
import type { SubmittedPIA } from '@/lib/supabase/pia';
import { isOverdue, SLA_DAYS } from '../adminStats';
import { daysBetween } from '@/utils/date';
import { useRolePath } from '@/features/auth/hooks/useRolePath';



export const QueueTable = ({ items }: { items: SubmittedPIA[] }) => {
  
  const rolePath = useRolePath();

  const sorted = useMemo(
    () =>
      [...items].sort(
        (a, b) =>
          Number(isOverdue(b)) - Number(isOverdue(a)) ||
          daysBetween(b.submittedAt) - daysBetween(a.submittedAt)
      ),
    [items]
  );
  
  const overdueCount = sorted.filter(isOverdue).length;

  return (
    <SectionCard 
      icon={ListTodo} 
      title={`Review Queue (${items.length})`}
      actions={
        overdueCount > 0 ? (
          <Badge size="sm" variant="soft" color="danger">{overdueCount} overdue</Badge>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <span
            aria-hidden
            className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-text-muted"
          >
            <ListTodo className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-medium text-text-primary">The queue is empty</p>
            <p className="mt-1 text-xs text-text-secondary">
              Submitted assessments waiting for review will appear here.
            </p>
          </div>
        </div>
      ) : (
        <ItemGroup variant="cards">
          {sorted.map((item, index) => {

            const waiting = daysBetween(item.submittedAt);
            const overdue = isOverdue(item);
            const { label: departmentLabel, Icon: DepartmentIcon } = getDepartment(item.department);

            return (
              <Item
                key={item.id}
                variant="card"
                interactive
                className="enter-row group relative"
                style={{ '--enter-delay': `${index * 50}ms` } as CSSProperties}
              >
                <ItemContent>
                  <ItemTitle>
                    <Link
                      to={rolePath(`pia/${item.id}`)}
                      className="inline-flex items-center gap-1 transition-colors after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-focus-ring group-hover:text-accent motion-reduce:transition-none"
                    >
                      {item.projectName}
                      <ArrowUpRight
                        aria-hidden
                        className="h-4 w-4 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100 motion-reduce:transition-none [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100"
                      />
                    </Link>
                  </ItemTitle>
                  <ItemDescription className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Badge size="sm" variant="plain" leftIcon={<DepartmentIcon />}>
                      {departmentLabel}
                    </Badge>
                    <Badge size="sm" variant="plain" leftIcon={<UserRound />}>
                      {item.reviewer ?? 'Unassigned'}
                    </Badge>
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Badge size="md" variant="outline" color={overdue ? 'danger' : 'neutral'} dot>
                    {overdue ? `Waiting ${waiting}d · over ${SLA_DAYS}d` : `Waiting ${waiting}d`}
                  </Badge>
                </ItemActions>
              </Item>
            );
          })}
        </ItemGroup>
      )}
    </SectionCard>
  )
}