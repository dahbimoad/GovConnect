import { useQuery } from '@tanstack/react-query';
import { getAdminAgencies, getAgencyDetails, type GetAdminAgenciesParams } from '../actions/admin-agencies';

export function useAdminAgencies(params: GetAdminAgenciesParams) {
  return useQuery({
    queryKey: ['admin-agencies', params],
    queryFn: () => getAdminAgencies(params),
  });
}

export function useAgencyDetails(agencyId: string) {
  return useQuery({
    queryKey: ['agency-details', agencyId],
    queryFn: () => getAgencyDetails(agencyId),
    enabled: !!agencyId,
  });
}
