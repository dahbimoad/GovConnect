'use client';

import { useQuery } from '@tanstack/react-query';
import { getAgencies, getAgencyById, type GetAgenciesParams, type GetAgenciesResponse } from '../actions/agencies';
import type { ActionsResponse } from '@/lib/types/actions.type';

/**
 * Hook to fetch agencies with filters
 */
export function useAgencies(params: GetAgenciesParams) {
  return useQuery<ActionsResponse<GetAgenciesResponse>>({
    queryKey: ['agencies', params],
    queryFn: async () => {
      const response = await getAgencies(params);
      return response;
    },
    staleTime: 300000, // 5 minutes
  });
}

/**
 * Hook to fetch a single agency by ID
 */
export function useAgencyById(agencyId: string) {
  return useQuery({
    queryKey: ['agency', agencyId],
    queryFn: () => getAgencyById(agencyId),
    staleTime: 300000, // 5 minutes
    enabled: !!agencyId,
  });
}
