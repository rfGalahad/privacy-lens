import { useMemo } from 'react';
import { useStore } from '@tanstack/react-form';

import { useAppForm } from '@/lib/form';
import { useAuth } from '@/features/auth';
import type { ActivityType } from '@/lib/supabase/activityLog';

import { RecentActivityTable } from '../components/RecentActivityTable';
import { useRecentActivity } from '../hooks/useRecentActivity';
import { ACTIVITY_EVENT_STYLE, getActivityEvent } from '../activityEvent';


const STATUS_OPTIONS = Object.entries(ACTIVITY_EVENT_STYLE).map(([value, { label }]) => ({
  value,
  label,
}));

export const MyActivityPage = () => {
  
  const { user } = useAuth();
  const userId = user?.id;

  const { data: activity = [], isLoading, isError, refetch } = useRecentActivity(userId);

  const form = useAppForm({
    defaultValues: { search: '', status: '' },
  });

  const { search, status } = useStore(form.store, (s) => s.values);

  // Already sorted newest-first by the query.
  const items = useMemo(() => {
    const query = search.trim().toLowerCase();
    return activity
      .filter((event) => !status || event.type === (status as ActivityType))
      .filter((event) => {
        if (!query) return true;
        const haystack =
          `${event.targetLabel} ${getActivityEvent(event.type).label} ${event.description}`.toLowerCase();
        return haystack.includes(query);
      });
  }, [activity, search, status]);

  return (
    <div className="mx-auto flex flex-col gap-6 pt-6">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-text-primary">My Activities</h1>
      </div>

      {/* SEARCH BAR & FILTERS */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <form.AppField name="search">
            {(field) => (
              <field.TextField
                label="Search"
                type="search"
                size="sm"
                placeholder="Search by project or activity"
              />
            )}
          </form.AppField>
        </div>

        <div className="w-full sm:w-56">
          <form.AppField name="status">
            {(field) => (
              <field.ComboBox
                label="Status"
                size="sm"
                placeholder="All statuses"
                options={STATUS_OPTIONS}
              />
            )}
          </form.AppField>
        </div>
      </div>

      {/* RECENT ACTIVITY TABLE */}
      {!userId || isLoading ? (
        <p className="text-sm text-text-secondary">Loading activity…</p>
      ) : isError ? (
        <p className="text-sm text-text-secondary">
          Couldn't load your recent activity.{' '}
          <button type="button" onClick={() => refetch()} className="text-accent hover:underline">
            Try again
          </button>
        </p>
      ) : (
        <RecentActivityTable items={items} userId={userId} />
      )}
    </div>
  );
};