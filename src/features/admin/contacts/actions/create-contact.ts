'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';
import { z } from 'zod';
import { EMAIL_TYPE_VALUES } from '@/lib/constants/email-types';

const createContactSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Must be a valid email'),
  phone: z.string().nullable(),
  title: z.string().nullable(),
  department: z.string().nullable(),
  emailType: z.enum(EMAIL_TYPE_VALUES as [string, ...string[]]).nullable(),
  contactFormUrl: z.string().url('Must be a valid URL').nullable().or(z.literal('')),
  firmId: z.string().nullable(),
  agencyId: z.string().min(1, 'Agency is required'),
});

export type CreateContactInput = z.infer<typeof createContactSchema>;

/**
 * Create a new contact
 */
export async function createContact(
  data: CreateContactInput
): Promise<ActionsResponse<{ contact: { id: string; firstName: string; lastName: string } }>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Validate input
    const validationResult = createContactSchema.safeParse(data);
    if (!validationResult.success) {
      return createErrorResponse(
        validationResult.error.errors[0]?.message || 'Invalid input'
      );
    }

    // Verify that the agency exists
    const agencyExists = await prisma.agency.findUnique({
      where: { id: data.agencyId },
    });

    if (!agencyExists) {
      return createErrorResponse('Selected agency does not exist');
    }

    // Check for duplicate email in same agency
    const duplicateEmail = await prisma.contact.findFirst({
      where: {
        email: data.email,
        agencyId: data.agencyId,
      },
    });

    if (duplicateEmail) {
      return createErrorResponse('A contact with this email already exists in this agency');
    }

    // Convert empty string to null for optional fields
    const createData = {
      ...validationResult.data,
      phone: validationResult.data.phone || null,
      title: validationResult.data.title || null,
      department: validationResult.data.department || null,
      emailType: validationResult.data.emailType || null,
      contactFormUrl: validationResult.data.contactFormUrl || null,
      firmId: validationResult.data.firmId || null,
    };

    // Create contact
    const newContact = await prisma.contact.create({
      data: createData,
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
    });

    return createSuccessResponse({
      contact: newContact,
    });
  } catch (error) {
    console.error('Error creating contact:', error);
    return createErrorResponse('Failed to create contact');
  }
}
