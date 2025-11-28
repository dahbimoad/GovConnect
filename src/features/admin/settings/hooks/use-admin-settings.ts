'use client';

import { useQuery } from '@tanstack/react-query';
import { getSystemStats } from '../actions/admin-settings';
import { QUERY_STALE_TIME } from '@/lib/constants/query';

export function useSystemStats() {
  return useQuery({
    queryKey: ['system-stats'],
    queryFn: () => getSystemStats(),
    staleTime: QUERY_STALE_TIME.MEDIUM,
  });
}
