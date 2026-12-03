import { useQuery } from '@tanstack/react-query';
import { fetchActivityLog } from '@/lib/supabase/activityLog';

export const useActivityLog = (limit?: number) =>
  useQuery({
    queryKey: ['activityLog', 'privacy_lens', 'all', limit],
    queryFn: () => fetchActivityLog(limit),
  });