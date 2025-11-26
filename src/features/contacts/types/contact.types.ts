import type { Contact, Agency } from '@prisma/client';

/**
 * Contact with agency relationship
 */
export type ContactWithAgency = Contact & {
  agency: Agency;
  isUnlocked?: boolean;
};

/**
 * Contact filters for search and pagination
 */
export type ContactFilters = {
  agencyId?: string;
  search?: string;
  page?: number;
  take?: number;
};
