'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getContacts, unlockContact, type GetContactsParams, type GetContactsResponse, type UnlockContactResponse } from '../actions/contacts';
import type { ActionsResponse } from '@/lib/types/actions.type';

/**
 * Hook to fetch contacts with filters
 */
export function useContacts(params: GetContactsParams) {
  return useQuery<ActionsResponse<GetContactsResponse>>({
    queryKey: ['contacts', params],
    queryFn: async () => {
      const response = await getContacts(params);
      return response;
    },
    staleTime: 300000, // 5 minutes - contacts don't change frequently
  });
}

/**
 * Hook to unlock a contact
 */
export function useUnlockContact() {
  const queryClient = useQueryClient();

  return useMutation<ActionsResponse<UnlockContactResponse>, Error, string>({
    mutationFn: async (contactId: string) => {
      return await unlockContact(contactId);
    },
    onSuccess: (response) => {
      if (response.status === 'SUCCESS') {
        // Invalidate all queries that show unlock status or usage
        queryClient.invalidateQueries({ queryKey: ['contacts'] });
        queryClient.invalidateQueries({ queryKey: ['agency'] });
        queryClient.invalidateQueries({ queryKey: ['daily-usage'] });
        queryClient.invalidateQueries({ queryKey: ['unlocked-contacts'] });
        queryClient.invalidateQueries({ queryKey: ['unlocked-contacts-stats'] });
        
        toast.success('Contact unlocked!', {
          description: `You have ${response.data?.remaining} unlocks remaining today.`,
        });
      } else {
        toast.error('Failed to unlock contact', {
          description: response.message,
        });
      }
    },
    onError: (error) => {
      toast.error('Error unlocking contact', {
        description: error.message,
      });
    },
  });
}
