'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';

/**
 * Get unique states from agencies for filtering
 */
export async function getAgencyStates(): Promise<ActionsResponse<string[]>> {
  try {
    const admin = await requireDbUser();
    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized');
    }

    const states = await prisma.agency.findMany({
      select: { state: true },
      distinct: ['state'],
      orderBy: { state: 'asc' },
    });

    return createSuccessResponse(states.map(s => s.state));
  } catch (error) {
    console.error('Error fetching states:', error);
    return createErrorResponse('Failed to fetch states');
  }
}

/**
 * Get unique agency types for filtering
 */
export async function getAgencyTypes(): Promise<ActionsResponse<string[]>> {
  try {
    const admin = await requireDbUser();
    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized');
    }

    const types = await prisma.agency.findMany({
      select: { type: true },
      distinct: ['type'],
      orderBy: { type: 'asc' },
    });

    return createSuccessResponse(types.map(t => t.type));
  } catch (error) {
    console.error('Error fetching types:', error);
    return createErrorResponse('Failed to fetch types');
  }
}


