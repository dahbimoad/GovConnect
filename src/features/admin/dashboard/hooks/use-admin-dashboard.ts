'use client';

import { useQuery } from '@tanstack/react-query';
import { getAdminDashboardStats } from '../actions/admin-dashboard';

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
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refetch every minute
  });
}

