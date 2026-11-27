import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client'; 
import { getFullName, getInitials } from '@/utils/string';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type PlanName = 'basic' | 'professional';
export type PrivacyLensRole = 'analyst' | 'reviewer';

export type PrivacyLensUserRow = {
  userId: string;
  subscriberId: string;
  initials: string;
  fullName: string;
  email: string;
  contactNumber: string | null;
  jobTitle: string | null;
  roles: PrivacyLensRole[];
  plan: PlanName | null;
  price: number | null;
  subscribedAt: string | null;
  createdAt: string;
  updatedAt: string | null;
};

type PrivacyLensUserRecord = {
  user_id: string;
  subscriber_id: string;
  job_title: string | null;
  roles: { role: PrivacyLensRole }[]; 
  created_at: string;
  updated_at: string | null;
  subscriber: {
    first_name: string;
    middle_name: string | null;
    last_name: string;
    suffix: string | null;
    email: string;
    contact_number: string | null;
    subscriptions: {
      started_at: string;
      service: { service_name: string } | null;
      plan: { plan_name: string; price: number } | null;
    }[];
  } | null;
};

//-----------------------------------------------------------
// FUNCTIONS
//-----------------------------------------------------------

const SERVICE_NAME = 'privacy_lens';

const toPrivacyLensUserRow  = (row: PrivacyLensUserRecord): PrivacyLensUserRow => {
  
  const s = row.subscriber;
  const sub = s?.subscriptions.find((x) => x.service?.service_name === SERVICE_NAME);

  return {
    userId: row.user_id,
    subscriberId: row.subscriber_id,
    initials: s ? getInitials(`${s.first_name} ${s.last_name}`) : '?',
    fullName: s
      ? getFullName({
          first: s.first_name,
          middle: s.middle_name,
          last: s.last_name,
          suffix: s.suffix,
        })
      : '—',
    email: s?.email ?? '—',
    contactNumber: s?.contact_number ?? null,
    jobTitle: row.job_title,
    roles: row.roles.map((x) => x.role).sort(),
    plan: (sub?.plan?.plan_name as PlanName | undefined) ?? null,
    price: sub?.plan?.price ?? null,
    subscribedAt: sub?.started_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const fetchPrivacyLensUsers = async (): Promise<PrivacyLensUserRow[]> => {
  const { data, error } = await supabase
    .from('privacy_lens_users')
    .select(`
      user_id,
      subscriber_id,
      job_title,
      created_at,
      updated_at,
      subscriber:subscribers (
        first_name,
        middle_name,
        last_name,
        suffix,
        email,
        contact_number,
        subscriptions (
          started_at,
          service:services ( service_name ),
          plan:plans ( plan_name, price )
        )
      ),
      roles:privacy_lens_user_roles ( role )
    `)
    .order('created_at', { ascending: false })
    .returns<PrivacyLensUserRecord[]>();
  
  if (error) throw error;
  
  return (data ?? []).map(toPrivacyLensUserRow );
};

export const deletePrivacyLensUsers = async (userIds: number[]): Promise<void> => {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return;

  const { data, error } = await supabase
    .from('privacy_lens_users')
    .delete()
    .in('user_id', ids)
    .select('user_id');

  if (error) throw error;

  // With RLS, a missing delete policy doesn't raise an error. It deletes 0 rows,
  // and a partial policy can delete only some of them.
  const deleted = data?.length ?? 0;
  
  if (deleted === 0) {
    throw new Error('Users were not deleted. Check delete permissions.');
  }
  if (deleted < ids.length) {
    throw new Error(
      `Only ${deleted} of ${ids.length} users were deleted. Check delete permissions.`,
    );
  }
};

export const deletePrivacyLensUser = (userId: number): Promise<void> =>
  deletePrivacyLensUsers([userId]);

export const privacyLensUsersQuery = queryOptions({
  queryKey: ['privacy-lens-users'],
  queryFn: fetchPrivacyLensUsers,
});