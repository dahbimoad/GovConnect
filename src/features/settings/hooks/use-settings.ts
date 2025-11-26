'use client';

import { useQuery } from '@tanstack/react-query';
import {
  getUserUsageHistory,
  getUserStats,
  type GetUsageHistoryParams,
} from '../actions/settings';

/**
 * Hook to fetch user's usage history
 */
export function useUsageHistory(params: GetUsageHistoryParams) {
  return useQuery({
    queryKey: ['usage-history', params],
    queryFn: () => getUserUsageHistory(params),
    staleTime: 60000, // 1 minute
  });
}

/**
 * Hook to fetch user's all-time stats
 */
export function useUserStats() {
  return useQuery({
    queryKey: ['user-stats'],
    queryFn: () => getUserStats(),
    staleTime: 300000, // 5 minutes
  });
}
