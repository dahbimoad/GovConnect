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
 * Hook to fetch a single agency by ID with paginated contacts
 */
export function useAgencyById(params: { agencyId: string; page?: number; pageSize?: number; search?: string }) {
  return useQuery({
    queryKey: ['agency', params.agencyId, params.page, params.pageSize, params.search],
    queryFn: () => getAgencyById(params),
    staleTime: 300000, // 5 minutes
    enabled: !!params.agencyId,
  });
}
