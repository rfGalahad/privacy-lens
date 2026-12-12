import { queryOptions } from '@tanstack/react-query';
import { fetchAvailableSubscribers } from '@/lib/supabase/subscribers';
import { fetchUsers } from '@/lib/supabase/users';

export const userKeys = {
  all: ['users'] as const,
  users: () => [...userKeys.all, 'privacy-lens'] as const,
  availableSubscribers: () => [...userKeys.all, 'subscribers', 'available'] as const,
};

export const usersQuery = queryOptions({
  queryKey: userKeys.users(),
  queryFn: fetchUsers,
});

export const availableSubscribersQuery = queryOptions({
  queryKey: userKeys.availableSubscribers(),
  queryFn: fetchAvailableSubscribers,
});