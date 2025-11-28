/**
 * Query configuration constants
 * Centralized cache and timing values for React Query
 */

export const QUERY_STALE_TIME = {
  SHORT: 30_000, // 30 seconds
  MEDIUM: 60_000, // 1 minute
  LONG: 300_000, // 5 minutes
  VERY_LONG: 600_000, // 10 minutes
} as const;

export const QUERY_GC_TIME = {
  SHORT: 60_000, // 1 minute
  MEDIUM: 300_000, // 5 minutes
  LONG: 600_000, // 10 minutes
} as const;

export const QUERY_REFETCH_INTERVAL = {
  FAST: 5_000, // 5 seconds
  MEDIUM: 15_000, // 15 seconds
  SLOW: 60_000, // 1 minute
} as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  LARGE_PAGE_SIZE: 20,
  SMALL_PAGE_SIZE: 5,
  AGENCY_SELECT_LIMIT: 50,
} as const;
