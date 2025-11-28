'use client';

import { useQuery } from '@tanstack/react-query';
import { getAdminDashboardStats } from '../actions/admin-dashboard';
import { QUERY_STALE_TIME, QUERY_REFETCH_INTERVAL } from '@/lib/constants/query';

export function useAdminDashboardStats() {
  return useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: async () => {
      const response = await getAdminDashboardStats();
      if (response.status !== 'SUCCESS' || !response.data) {
        throw new Error(response.message || 'Failed to fetch admin dashboard stats');
      }
      return response.data;
    },
    staleTime: QUERY_STALE_TIME.SHORT,
    refetchInterval: QUERY_REFETCH_INTERVAL.SLOW,
  });
}

