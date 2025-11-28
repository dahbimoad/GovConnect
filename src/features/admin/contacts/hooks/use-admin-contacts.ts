import { useQuery } from '@tanstack/react-query';
import { getAdminContacts, getContactDetails } from '../actions/admin-contacts';
import type { GetAdminContactsParams } from '../types/contact-admin.types';

export function useAdminContacts(params: GetAdminContactsParams) {
  return useQuery({
    queryKey: ['admin-contacts', params],
    queryFn: () => getAdminContacts(params),
  });
}

export function useContactDetails(contactId: string) {
  return useQuery({
    queryKey: ['contact-details', contactId],
    queryFn: () => getContactDetails(contactId),
    enabled: !!contactId,
  });
}
