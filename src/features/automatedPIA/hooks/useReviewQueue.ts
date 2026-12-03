import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth';
import { listReviewQueue } from '@/lib/supabase/pia';

export function useReviewQueue() {
  const { user } = useAuth();
  const role = user?.activeRole;
  const reviewerId = role === 'reviewer' ? user?.id : undefined;

  return useQuery({
    queryKey: ['review-queue', role, user?.id],
    queryFn: () => listReviewQueue({ reviewerId }),
    enabled: role === 'admin' || role === 'reviewer',
  });
}