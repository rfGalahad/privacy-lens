import { useQuery } from '@tanstack/react-query';
import { fetchRecentActivity } from '@/lib/supabase/activityLog';

type Options = { limit?: number; includeActor?: boolean };

export const useRecentActivity = (userId: string | undefined, options: Options = {}) =>
  useQuery({
    queryKey: ['activityLog', 'pdg_pia', 'recent', userId, options],
    queryFn: () => fetchRecentActivity(userId!, options),
    enabled: !!userId,
  });