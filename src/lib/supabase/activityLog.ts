import { supabase } from '@/lib/supabase/client';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type PiaActivityType =
  | 'draft'
  | 'submitted'
  | 'in_review'
  | 'pending_review'
  | 'review_completed'
  | 'deleted';

export type UserActivityType =
  | 'user_added'
  | 'user_removed'
  | 'user_role_changed';

export type ActivityType = PiaActivityType | UserActivityType;

export type ActivityTargetType = 'pia_project' | 'user';

export interface ActivityLog {
  id: string;
  type: ActivityType;
  actorId: string;
  actorName: string;
  action: string;
  targetType: ActivityTargetType;
  targetId: string;
  targetLabel: string;
  subjectUserId: string | null;
  description: string;
  createdAt: string; // ISO
}

type ActivityLogRow = {
  id: string;
  actor_id: string;
  actor_name: string;
  action: string;
  target_type: string;
  target_id: string;
  target_label: string;
  subject_user_id: string | null;
  description: string;
  created_at: string;
};

export type NewActivityLog = {
  type: ActivityType;          // stored in `action` (the event key)
  actorId: string;
  actorName: string;
  targetType: ActivityTargetType;
  targetId: string;
  targetLabel: string;
  subjectUserId: string | null; // project owner (PIA events) or affected user (user events)
  description: string;
};

type RecentActivityOptions = {
  limit?: number;
  includeActor?: boolean; // also include events the user performed, not just ones about them
};

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const APPLICATION = 'privacy_lens';

const ACTIVITY_COLUMNS =
  'id, actor_id, actor_name, action, target_type, target_id, target_label, subject_user_id, description, created_at';

//-----------------------------------------------------------
// MAPPER
//-----------------------------------------------------------

const toActivityLog = (row: ActivityLogRow): ActivityLog => ({
  id: row.id,
  type: row.action as ActivityType, // `action` holds the event key
  actorId: row.actor_id,
  actorName: row.actor_name,
  action: row.action,
  targetType: row.target_type as ActivityTargetType,
  targetId: row.target_id,
  targetLabel: row.target_label,
  subjectUserId: row.subject_user_id,
  description: row.description,
  createdAt: row.created_at,
});

//-----------------------------------------------------------
// QUERIES
//-----------------------------------------------------------

export const logActivity = async (entry: NewActivityLog): Promise<void> => {
  const { error } = await supabase.from('activity_logs').insert({
    application: APPLICATION,
    action: entry.type,
    actor_id: entry.actorId,
    actor_name: entry.actorName,
    target_type: entry.targetType,
    target_id: entry.targetId,
    target_label: entry.targetLabel,
    subject_user_id: entry.subjectUserId,
    description: entry.description,
  });

  // A failed log should never fail the action the user actually took.
  if (error) console.error('Failed to write activity log', error);
};

export const fetchActivityLog = async (limit = 500): Promise<ActivityLog[]> => {
  const { data, error } = await supabase
    .from('activity_logs')
    .select(ACTIVITY_COLUMNS)
    .eq('application', APPLICATION)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as ActivityLogRow[]).map(toActivityLog);
};

export const fetchRecentActivity = async (
  userId: string,
  { limit = 200, includeActor = false }: RecentActivityOptions = {},
): Promise<ActivityLog[]> => {
  let query = supabase
    .from('activity_logs')
    .select(ACTIVITY_COLUMNS)
    .eq('application', APPLICATION)
    .eq('target_type', 'pia_project')
    .order('created_at', { ascending: false })
    .limit(limit);

  query = includeActor
    ? query.or(`subject_user_id.eq.${userId},actor_id.eq.${userId}`)
    : query.eq('subject_user_id', userId);

  const { data, error } = await query;
  if (error) throw error;
  return (data as ActivityLogRow[]).map(toActivityLog);
};