import type { CSSProperties } from 'react';

import { AlertCircle, ArrowUpRight, File, FilePlus2 } from 'lucide-react';
import { Link } from 'react-router-dom';

import {
  Item, 
  ItemContent, 
  ItemDescription, 
  ItemGroup, 
  ItemTitle, 
  Badge,
  Button,
  SectionCard,
  ItemActions
} from '@/components/ui';
import { 
  getPIAStatus,
  getDepartment 
} from '@/features/automatedPIA';

import type { ProjectItem } from '../dashboardStats';
import { useRolePath } from '@/features/auth/hooks/useRolePath';
import { cn } from '@/lib/cn';

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const DEFAULT_LIMIT = 4;

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const ProjectList = ({ 
  items,
  limit = DEFAULT_LIMIT,
}: { 
  items: ProjectItem[];
  limit?: number; 
}) => {
  
  const visible = items.slice(0, limit);
  const hasMore = items.length > limit;
  const rolePath = useRolePath();

  return (
    <SectionCard
      icon={File}
      title={`Projects (${items.length})`}
      actions={
        hasMore ? (
          <Button
            size="sm"
            variant="text"
            label="View all"
            to={rolePath("pias")}
          />
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <span
            aria-hidden
            className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-text-muted"
          >
            <FilePlus2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-medium text-text-primary">No projects yet</p>
            <p className="mt-1 text-xs text-text-secondary">
              Start your first privacy impact assessment to see it here.
            </p>
          </div>
          <Button
            size="sm"
            variant="outlined"
            label="Start a project"
            prefixIcon={FilePlus2}
            to={rolePath("pias/new")}
          />
        </div>
      ) : (
        <ItemGroup variant="cards">
          {visible.map(({ pia, kind, needsAttention, message }, index) => {
            
            const {
              label: piaStatusLabel,
              color: piaStatusColor,
              icon: PIAStatusIcon,
            } = getPIAStatus(pia.status);

            const {
              label: departmentLabel,
              Icon: DepartmentIcon,
            } = getDepartment(pia.department);

            const to = kind === 'draft'
              ? rolePath('pias/new')
              : rolePath(`pias/${pia.id}`);

            return (
              <Item
                key={pia.id}
                variant="card"
                interactive
                className={cn(
                  'enter-row group relative',
                  needsAttention && 'border-l-4 border-l-warning',
                )}
                style={{ '--enter-delay': `${index * 50}ms` } as CSSProperties}
              >
                <ItemContent>
                  <ItemTitle>
                    <Link
                      to={to}
                      className="inline-flex items-center gap-1 transition-colors after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-focus-ring group-hover:text-accent motion-reduce:transition-none"
                    >
                      {pia.projectName}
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
                  </ItemDescription>

                  {message && (
                    <p
                      className={cn(
                        'mt-2 flex items-start gap-1.5 text-xs',
                        needsAttention ? 'text-text-primary' : 'text-text-secondary',
                      )}
                    >
                      {needsAttention && (
                        <AlertCircle aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                      )}
                      <span>{message}</span>
                    </p>
                  )}
                </ItemContent>

                <ItemActions>
                  <Badge 
                    size="md" 
                    variant="outline" 
                    color={piaStatusColor} 
                    leftIcon={<PIAStatusIcon />}
                  >
                    {piaStatusLabel}
                  </Badge>
                </ItemActions>
              </Item>
            );
          })}
        </ItemGroup>
      )}
    </SectionCard>
  );
}