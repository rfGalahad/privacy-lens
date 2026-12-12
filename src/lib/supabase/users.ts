import { supabase } from '@/lib/supabase/client'; 
import { getFullName, getInitials } from '@/utils/string';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type PlanName = 'basic' | 'professional';
export type UserRole = 'analyst' | 'reviewer';

export type UserRow = {
  userId: number;
  subscriberId: string;
  initials: string;
  fullName: string;
  email: string;
  contactNumber: string | null;
  jobTitle: string | null;
  roles: UserRole[];
  plan: PlanName | null;
  price: number | null;
  subscribedAt: string | null;
  createdAt: string;
  updatedAt: string | null;
};

export interface AddUserInput {
  subscriberId: string;   
  jobTitle?: string;
  roles?: UserRole[];
  planId?: string; 
}

export interface InviteUserInput {
  firstName: string;
  lastName: string;
  email: string;
  jobTitle?: string;
  roles?: UserRole[];
  planId: string;           
}

type SubscriptionRecord = {
  started_at: string;
  expires_at: string | null;
  cancelled_at: string | null;
  service: { service_name: string } | null;
  plan: { plan_name: string; price: number } | null;
};

type UserRecord = {
  user_id: number;          
  subscriber_id: string;
  job_title: string | null;
  roles: { role: UserRole }[];
  created_at: string;
  updated_at: string | null;
  subscriber: {
    first_name: string;
    middle_name: string | null;
    last_name: string;
    suffix: string | null;
    email: string;
    contact_number: string | null;
    subscriptions: SubscriptionRecord[];
  } | null;
};

//-----------------------------------------------------------
// FUNCTIONS
//-----------------------------------------------------------

const SERVICE_NAME = 'pdg_pia';

const pickCurrentSubscription = (subs: SubscriptionRecord[] = []) => {
  const now = Date.now();

  const forService = subs
    .filter((x) => x.service?.service_name === SERVICE_NAME)
    .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime());

  const isActive = (x: SubscriptionRecord) =>
    !x.cancelled_at && (!x.expires_at || new Date(x.expires_at).getTime() > now);

  // newest active subscription, else fall back to the newest one so the row still shows something
  return forService.find(isActive) ?? forService[0];
};

const toUserRow  = (row: UserRecord): UserRow => {
  
  const s = row.subscriber;
  const sub = pickCurrentSubscription(s?.subscriptions);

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

export async function inviteUser(input: InviteUserInput) {
  const { data, error } = await supabase.functions.invoke('create-pdg-pia-user', { body: input });
  if (error) throw error;
  return data.userId as number;
}

export async function addUser({
  subscriberId,
  jobTitle,
  roles = ['analyst'],
  planId
}: AddUserInput) {
  const { data, error } = await supabase.rpc('add_pdg_pia_user', {
    p_subscriber_id: subscriberId,
    p_job_title: jobTitle ?? null,
    p_roles: roles,
    p_plan_id: planId ?? null,
  });
  if (error) throw error;
  return data as number;
}

export const fetchUsers = async (): Promise<UserRow[]> => {
  const { data, error } = await supabase
    .from('pdg_pia_users')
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
          expires_at,
          cancelled_at,
          service:services ( service_name ),
          plan:plans ( plan_name, price )
        )
      ),
      roles:pdg_pia_user_roles ( role )
    `)
    .order('created_at', { ascending: false })
    .returns<UserRecord[]>();
  
  if (error) throw error;
  
  return (data ?? []).map(toUserRow );
};

export const deleteUser = (userId: number): Promise<void> =>
  deleteUsers([userId]);

export const deleteUsers = async (userIds: number[]): Promise<void> => {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return;

  const { data, error } = await supabase
    .from('pdg_pia_users')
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


