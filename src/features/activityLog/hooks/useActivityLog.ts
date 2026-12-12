import { useQuery } from '@tanstack/react-query';
import { fetchActivityLog } from '@/lib/supabase/activityLog';

export const useActivityLog = (limit?: number) =>
  useQuery({
    queryKey: ['activityLog', 'pdg_pia', 'all', limit],
    queryFn: () => fetchActivityLog(limit),
  });