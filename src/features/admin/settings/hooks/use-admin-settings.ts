'use client';

import { useQuery } from '@tanstack/react-query';
import { getSystemStats } from '../actions/admin-settings';

export function useSystemStats() {
  return useQuery({
    queryKey: ['system-stats'],
    queryFn: () => getSystemStats(),
    staleTime: 60000, // 1 minute
  });
}
