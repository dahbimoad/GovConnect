'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getContacts, unlockContact } from '../actions/contacts';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { QUERY_STALE_TIME } from '@/lib/constants/query';
import type { GetContactsParams, GetContactsResponse, UnlockContactResponse } from '../types/contact-actions.types';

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
    staleTime: QUERY_STALE_TIME.LONG,
  });
}

/**
 * Hook to unlock a contact with optimistic updates
 */
export function useUnlockContact() {
  const queryClient = useQueryClient();

  return useMutation<
    ActionsResponse<UnlockContactResponse>, 
    Error, 
    string, 
    { previousAgency: unknown }
  >({
    mutationFn: async (contactId: string) => {
      return await unlockContact(contactId);
    },
    // Optimistic update - update UI immediately before server responds
    onMutate: async (contactId: string) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['agency'] });
      
      // Snapshot previous value
      const previousAgency = queryClient.getQueryData(['agency']);
      
      // Optimistically update agency data
      queryClient.setQueriesData({ queryKey: ['agency'] }, (old: unknown) => {
        if (!old || typeof old !== 'object' || !('data' in old)) return old;
        
        const oldData = old as { data?: { contacts?: Array<{ id: string; isUnlocked: boolean }> } };
        if (!oldData.data?.contacts) return old;
        
        return {
          ...old,
          data: {
            ...oldData.data,
            contacts: oldData.data.contacts.map((contact) =>
              contact.id === contactId
                ? { ...contact, isUnlocked: true }
                : contact
            ),
          },
        };
      });
      
      return { previousAgency };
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
    onError: (error, _contactId, context) => {
      // Rollback optimistic update on error
      if (context?.previousAgency) {
        queryClient.setQueryData(['agency'], context.previousAgency);
      }
      
      toast.error('Error unlocking contact', {
        description: error.message,
      });
    },
  });
}
