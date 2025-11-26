'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getDailyUsage, type DailyUsageData } from '../actions/usage';
import { unlockContact } from '@/features/contacts/actions/contacts';
import type { ActionsResponse } from '@/lib/types/actions.type';

/**
 * Hook to get current user's daily usage stats
 * Returns { unlockCount, limit, remaining, date, isLoading, error }
 */
export function useUsage(options?: { enabled?: boolean }) {
  return useQuery<ActionsResponse<DailyUsageData>>({
    queryKey: ['daily-usage'],
    queryFn: async () => {
      const response = await getDailyUsage();
      return response;
    },
    staleTime: 5000, // 5 seconds - more aggressive for real-time feel
    refetchInterval: 15000, // Refetch every 15 seconds for near real-time updates
    refetchOnWindowFocus: true, // Refetch when user returns to tab
    enabled: options?.enabled ?? true, // Allow disabling the query
  });
}

/**
 * Hook to check if user can unlock a contact
 */
export function useCanUnlock() {
  return useQuery({
    queryKey: ['can-unlock'],
    queryFn: async () => {
      const usage = await getDailyUsage();
      if (usage.status === 'SUCCESS' && usage.data) {
        return {
          status: 'SUCCESS' as const,
          data: {
            canUnlock: usage.data.remaining > 0,
            remaining: usage.data.remaining,
          },
        };
      }
      return {
        status: 'ERROR' as const,
        message: 'Failed to check unlock status',
        data: null,
      };
    },
    staleTime: 30000,
  });
}

/**
 * Hook to unlock a contact with optimistic updates
 */
export function useUnlockContact() {
  const queryClient = useQueryClient();
  
  return useMutation<
    unknown,
    Error,
    string,
    { previousUsage: unknown }
  >({
    mutationFn: (contactId: string) => unlockContact(contactId),
    // Optimistic update for instant UI feedback
    onMutate: async () => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ['daily-usage'] });
      
      // Snapshot previous value
      const previousUsage = queryClient.getQueryData(['daily-usage']);
      
      // Optimistically update usage
      queryClient.setQueryData(['daily-usage'], (old: unknown) => {
        if (!old || typeof old !== 'object' || !('data' in old)) return old;
        
        const oldData = old as { data?: { unlockCount: number; remaining: number } };
        if (!oldData.data) return old;
        
        return {
          ...old,
          data: {
            ...oldData.data,
            unlockCount: oldData.data.unlockCount + 1,
            remaining: Math.max(0, oldData.data.remaining - 1),
          },
        };
      });
      
      return { previousUsage };
    },
    onSuccess: () => {
      // Refetch with real data from server
      queryClient.invalidateQueries({ queryKey: ['daily-usage'] });
      queryClient.invalidateQueries({ queryKey: ['can-unlock'] });
      queryClient.invalidateQueries({ queryKey: ['agency'] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      queryClient.invalidateQueries({ queryKey: ['unlocked-contacts'] });
      queryClient.invalidateQueries({ queryKey: ['unlocked-contacts-stats'] });
    },
    onError: (_err, _contactId, context) => {
      // Rollback on error
      if (context?.previousUsage) {
        queryClient.setQueryData(['daily-usage'], context.previousUsage);
      }
    },
  });
}
