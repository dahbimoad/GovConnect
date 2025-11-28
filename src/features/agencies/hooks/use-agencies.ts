'use client';

import { useQuery } from '@tanstack/react-query';
import { getAgencies, getAgencyById } from '../actions/agencies';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { QUERY_STALE_TIME } from '@/lib/constants/query';
import type { GetAgenciesParams, GetAgenciesResponse } from '../types/agency-actions.types';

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
    staleTime: QUERY_STALE_TIME.LONG,
  });
}

/**
 * Hook to fetch a single agency by ID with paginated contacts
 */
export function useAgencyById(params: { agencyId: string; page?: number; pageSize?: number; search?: string }) {
  return useQuery({
    queryKey: ['agency', params.agencyId, params.page, params.pageSize, params.search],
    queryFn: () => getAgencyById(params),
    staleTime: QUERY_STALE_TIME.LONG,
    enabled: !!params.agencyId,
  });
}
