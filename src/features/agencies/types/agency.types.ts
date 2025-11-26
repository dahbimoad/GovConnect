import type { Agency } from '@prisma/client';

/**
 * Agency with contact count
 */
export type AgencyWithContactCount = Agency & {
  _count: {
    contacts: number;
  };
};

/**
 * Agency filters for search and pagination
 */
export type AgencyFilters = {
  search?: string;
  state?: string;
  type?: string;
  county?: string;
  page?: number;
  take?: number;
};
