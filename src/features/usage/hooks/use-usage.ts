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
 * Hook to unlock a contact
 */
export function useUnlockContact() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (contactId: string) => unlockContact(contactId),
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['daily-usage'] });
      queryClient.invalidateQueries({ queryKey: ['can-unlock'] });
      queryClient.invalidateQueries({ queryKey: ['agency'] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}
