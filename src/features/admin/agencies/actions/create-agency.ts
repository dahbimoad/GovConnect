'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';
import { z } from 'zod';

const createAgencySchema = z.object({
  name: z.string().min(1, 'Agency name is required'),
  state: z.string().min(1, 'State is required'),
  stateCode: z.string().length(2, 'State code must be 2 characters').nullable(),
  type: z.string().min(1, 'Agency type is required'),
  population: z.number().int().positive().nullable(),
  county: z.string().nullable(),
  website: z.string().url('Must be a valid URL').nullable().or(z.literal('')),
});

export type CreateAgencyInput = z.infer<typeof createAgencySchema>;

/**
 * Create a new agency
 */
export async function createAgency(
  data: CreateAgencyInput
): Promise<ActionsResponse<{ agency: { id: string; name: string } }>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Validate input
    const validationResult = createAgencySchema.safeParse(data);
    if (!validationResult.success) {
      return createErrorResponse(
        validationResult.error.errors[0]?.message || 'Invalid input'
      );
    }

    // Check for duplicate agency name in same state
    const duplicateAgency = await prisma.agency.findFirst({
      where: {
        name: data.name,
        state: data.state,
      },
    });

    if (duplicateAgency) {
      return createErrorResponse('An agency with this name already exists in this state');
    }

    // Convert empty string to null for optional fields
    const createData = {
      ...validationResult.data,
      stateCode: validationResult.data.stateCode || null,
      population: validationResult.data.population || null,
      county: validationResult.data.county || null,
      website: validationResult.data.website || null,
    };

    // Create agency
    const newAgency = await prisma.agency.create({
      data: createData,
      select: {
        id: true,
        name: true,
      },
    });

    return createSuccessResponse({
      agency: newAgency,
    });
  } catch (error) {
    console.error('Error creating agency:', error);
    return createErrorResponse('Failed to create agency');
  }
}
