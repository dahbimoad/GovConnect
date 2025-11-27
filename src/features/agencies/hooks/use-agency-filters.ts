import { useQuery } from '@tanstack/react-query';
import { getAgencyFilters } from '../actions/get-agency-filters';

export function useAgencyFilters() {
  return useQuery({
    queryKey: ['agency-filters'],
    queryFn: () => getAgencyFilters(),
    staleTime: 1000 * 60 * 10, // 10 minutes - filters don't change often
  });
}
