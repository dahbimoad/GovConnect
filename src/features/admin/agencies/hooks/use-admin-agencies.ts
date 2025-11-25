'use client';

import { useQuery } from '@tanstack/react-query';
import { getAdminAgencies, type GetAdminAgenciesParams, type GetAdminAgenciesResponse } from '../actions/admin-agencies';
import type { ActionsResponse } from '@/lib/types/actions.type';

/**
 * Hook to fetch agencies for admin with extended fields
 */
export function useAdminAgencies(params: GetAdminAgenciesParams) {
  return useQuery<ActionsResponse<GetAdminAgenciesResponse>>({
    queryKey: ['admin-agencies', params],
    queryFn: async () => {
      const response = await getAdminAgencies(params);
      return response;
    },
    staleTime: 300000, // 5 minutes
  });
}

