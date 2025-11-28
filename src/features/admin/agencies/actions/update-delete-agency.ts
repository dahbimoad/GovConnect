'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';
import { z } from 'zod';

const updateAgencySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  state: z.string().min(1, 'State is required'),
  stateCode: z.string().nullable(),
  type: z.string().min(1, 'Type is required'),
  population: z.number().nullable(),
  county: z.string().nullable(),
  website: z.string().url('Must be a valid URL').nullable().or(z.literal('')),
});

export type UpdateAgencyInput = z.infer<typeof updateAgencySchema>;

/**
 * Update agency details
 */
export async function updateAgency(
  agencyId: string,
  data: UpdateAgencyInput
): Promise<ActionsResponse<{ agency: { id: string; name: string } }>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Validate input
    const validationResult = updateAgencySchema.safeParse(data);
    if (!validationResult.success) {
      return createErrorResponse(
        validationResult.error.errors[0]?.message || 'Invalid input'
      );
    }

    // Check if agency exists
    const existingAgency = await prisma.agency.findUnique({
      where: { id: agencyId },
    });

    if (!existingAgency) {
      return createErrorResponse('Agency not found');
    }

    // Convert empty string to null for optional fields
    const updateData = {
      ...validationResult.data,
      website: validationResult.data.website || null,
      stateCode: validationResult.data.stateCode || null,
      county: validationResult.data.county || null,
    };

    // Update agency
    const updatedAgency = await prisma.agency.update({
      where: { id: agencyId },
      data: updateData,
      select: {
        id: true,
        name: true,
      },
    });

    return createSuccessResponse({
      agency: updatedAgency,
    });
  } catch (error) {
    console.error('Error updating agency:', error);
    return createErrorResponse('Failed to update agency');
  }
}

/**
 * Delete agency and all associated contacts
 */
export async function deleteAgency(
  agencyId: string
): Promise<ActionsResponse<{ message: string }>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Check if agency exists
    const agency = await prisma.agency.findUnique({
      where: { id: agencyId },
      select: {
        id: true,
        name: true,
        _count: {
          select: { contacts: true },
        },
      },
    });

    if (!agency) {
      return createErrorResponse('Agency not found');
    }

    // Delete agency (cascade will delete contacts and unlocks)
    await prisma.agency.delete({
      where: { id: agencyId },
    });

    return createSuccessResponse({
      message: `Agency "${agency.name}" and ${agency._count.contacts} associated contacts deleted successfully`,
    });
  } catch (error) {
    console.error('Error deleting agency:', error);
    return createErrorResponse('Failed to delete agency');
  }
}
