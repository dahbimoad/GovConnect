'use client';

import { useQuery } from '@tanstack/react-query';
import {
  getUserUsageHistory,
  getUserStats,
} from '../actions/settings';
import { QUERY_STALE_TIME } from '@/lib/constants/query';
import type { GetUsageHistoryParams } from '../types/settings-actions.types';

/**
 * Hook to fetch user's usage history
 */
export function useUsageHistory(params: GetUsageHistoryParams) {
  return useQuery({
    queryKey: ['usage-history', params],
    queryFn: () => getUserUsageHistory(params),
    staleTime: QUERY_STALE_TIME.MEDIUM,
  });
}

/**
 * Hook to fetch user's all-time stats
 */
export function useUserStats() {
  return useQuery({
    queryKey: ['user-stats'],
    queryFn: () => getUserStats(),
    staleTime: QUERY_STALE_TIME.LONG,
  });
}
