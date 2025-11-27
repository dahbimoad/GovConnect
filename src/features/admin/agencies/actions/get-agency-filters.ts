'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';

export interface AgencyFiltersResponse {
  types: string[];
  states: string[];
}

/**
 * Get unique agency types and states from database for filters
 * Following DRY principle - dynamic filters instead of hardcoded
 */
export async function getAgencyFilters(): Promise<ActionsResponse<AgencyFiltersResponse>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Fetch distinct types and states in parallel
    const [types, states] = await Promise.all([
      prisma.agency.findMany({
        select: { type: true },
        distinct: ['type'],
        orderBy: { type: 'asc' },
      }),
      prisma.agency.findMany({
        select: { state: true },
        distinct: ['state'],
        orderBy: { state: 'asc' },
      }),
    ]);

    return createSuccessResponse({
      types: types.map((t) => t.type),
      states: states.map((s) => s.state),
    });
  } catch (error) {
    console.error('Error fetching agency filters:', error);
    return createErrorResponse('Failed to fetch filter options');
  }
}
