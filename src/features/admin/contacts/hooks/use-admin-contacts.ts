'use client';

import { useQuery } from '@tanstack/react-query';
import { getAdminContacts, type GetAdminContactsParams, type GetAdminContactsResponse } from '../actions/admin-contacts';
import type { ActionsResponse } from '@/lib/types/actions.type';

/**
 * Hook to fetch contacts for admin with full data (no obfuscation)
 */
export function useAdminContacts(params: GetAdminContactsParams) {
  return useQuery<ActionsResponse<GetAdminContactsResponse>>({
    queryKey: ['admin-contacts', params],
    queryFn: async () => {
      const response = await getAdminContacts(params);
      return response;
    },
    staleTime: 300000, // 5 minutes
  });
}

