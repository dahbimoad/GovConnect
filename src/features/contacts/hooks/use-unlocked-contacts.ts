'use client';

import { useQuery } from '@tanstack/react-query';
import {getUnlockedContacts} from '../actions/unlocked-contacts';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { QUERY_STALE_TIME } from '@/lib/constants/query';
import type { GetUnlockedContactsParams, GetUnlockedContactsResponse } from '../types/contact-actions.types';

export function useUnlockedContacts(params: GetUnlockedContactsParams) {
  return useQuery<ActionsResponse<GetUnlockedContactsResponse>>({
    queryKey: ['unlocked-contacts', params],
    queryFn: async () => {
      const response = await getUnlockedContacts(params);
      return response;
    },
    staleTime: QUERY_STALE_TIME.SHORT,
  });
}
