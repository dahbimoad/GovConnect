'use client';

import { useQuery } from '@tanstack/react-query';
import { getDailyUsage, type DailyUsageData } from '../actions/usage';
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
    staleTime: 30000, // 30 seconds - refresh frequently for real-time updates
    refetchInterval: 60000, // Refetch every minute
    enabled: options?.enabled ?? true, // Allow disabling the query
  });
}
