import { useMemo } from 'react';
import { useStore } from '@tanstack/react-form';

import { useAppForm } from '@/lib/form';
import { RecentActivityTable } from '../components/RecentActivityTable';
import { ACTIVITY_EVENT_STYLE } from '../activityEvent';
import { MOCK_ACTIVITY, type ActivityType } from '@/lib/supabase/activityLog';


const STATUS_OPTIONS = Object.entries(ACTIVITY_EVENT_STYLE).map(([value, { label }]) => ({
  value,
  label,
}));

export const RecentActivityPage = () => {

  const userId = 'USERID-0001';

  // ComboBox and TextField read from a TanStack form field context,
  // so the filters live in a small form. '' for status means "all".
  const form = useAppForm({
    defaultValues: { search: '', status: '' },
  });
  const { search, status } = useStore(form.store, (s) => s.values);

  const items = useMemo(() => {
    const query = search.trim().toLowerCase();
    return MOCK_ACTIVITY
      .filter((event) => !status || event.type === (status as ActivityType))
      .filter(
        (event) =>
          !query || `${event.targetLabel} ${event.action}`.toLowerCase().includes(query),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [search, status]);

  return (
    <div className="mx-auto flex flex-col gap-6 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-text-primary">Recent Activities</h1>
      </div>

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

      <RecentActivityTable items={items} userId={userId}/>
    </div>
  );
};