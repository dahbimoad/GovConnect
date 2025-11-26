'use client';

import { useQuery } from '@tanstack/react-query';
import {
  getUnlockedContacts,
  getUnlockedContactsStats,
  type GetUnlockedContactsParams,
  type GetUnlockedContactsResponse,
} from '../actions/unlocked-contacts';
import type { ActionsResponse } from '@/lib/types/actions.type';

export function useUnlockedContacts(params: GetUnlockedContactsParams) {
  return useQuery<ActionsResponse<GetUnlockedContactsResponse>>({
    queryKey: ['unlocked-contacts', params],
    queryFn: async () => {
      const response = await getUnlockedContacts(params);
      return response;
    },
    staleTime: 30000, // 30 seconds - refresh moderately
  });
}

/**
 * React Query hook to fetch unlock statistics
 * 
 * Returns summary statistics about the user's unlock activity:
 * - Total contacts unlocked (lifetime)
 * - Contacts unlocked today
 * - Number of unique agencies
 * 
 * @returns Query result with stats data
 * 
 * @example
 * ```tsx
 * const { data } = useUnlockedContactsStats();
 * // data.data = { totalUnlocked: 47, unlockedToday: 5, uniqueAgencies: 12 }
 * ```
 */
export function useUnlockedContactsStats() {
  return useQuery({
    queryKey: ['unlocked-contacts-stats'],
    queryFn: async () => {
      const response = await getUnlockedContactsStats();
      return response;
    },
    staleTime: 60000, // 1 minute - stats change less frequently
  });
}

