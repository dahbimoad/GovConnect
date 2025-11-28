'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getImportHistory,
  getImportStats,
  deleteImportHistory,
} from '../actions/import-history';
import type { GetImportHistoryParams } from '../types/import.types';

export function useImportHistory(params: GetImportHistoryParams = {}) {
  return useQuery({
    queryKey: ['import-history', params],
    queryFn: () => getImportHistory(params),
  });
}

export function useImportStats() {
  return useQuery({
    queryKey: ['import-stats'],
    queryFn: () => getImportStats(),
  });
}

export function useDeleteImportHistory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteImportHistory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['import-history'] });
      queryClient.invalidateQueries({ queryKey: ['import-stats'] });
    },
  });
}
