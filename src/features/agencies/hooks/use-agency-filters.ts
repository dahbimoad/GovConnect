import { useQuery } from '@tanstack/react-query';
import { getAgencyFilters } from '../actions/get-agency-filters';
import { QUERY_STALE_TIME } from '@/lib/constants/query';

export function useAgencyFilters() {
  return useQuery({
    queryKey: ['agency-filters'],
    queryFn: () => getAgencyFilters(),
    staleTime: QUERY_STALE_TIME.VERY_LONG,
  });
}
