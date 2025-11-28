'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';
import { z } from 'zod';
import { EMAIL_TYPE_VALUES } from '@/lib/constants/email-types';

const updateContactSchema = z.object({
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

export type UpdateContactInput = z.infer<typeof updateContactSchema>;

/**
 * Update contact details
 */
export async function updateContact(
  contactId: string,
  data: UpdateContactInput
): Promise<ActionsResponse<{ contact: { id: string; firstName: string; lastName: string } }>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Validate input
    const validationResult = updateContactSchema.safeParse(data);
    if (!validationResult.success) {
      return createErrorResponse(
        validationResult.error.errors[0]?.message || 'Invalid input'
      );
    }

    // Check if contact exists
    const existingContact = await prisma.contact.findUnique({
      where: { id: contactId },
    });

    if (!existingContact) {
      return createErrorResponse('Contact not found');
    }

    // Check for duplicate email in same agency
    if (data.email !== existingContact.email || data.agencyId !== existingContact.agencyId) {
      const duplicateEmail = await prisma.contact.findFirst({
        where: {
          email: data.email,
          agencyId: data.agencyId,
          id: { not: contactId },
        },
      });

      if (duplicateEmail) {
        return createErrorResponse('A contact with this email already exists in this agency');
      }
    }

    // Verify that the new agency exists
    const agencyExists = await prisma.agency.findUnique({
      where: { id: data.agencyId },
    });

    if (!agencyExists) {
      return createErrorResponse('Selected agency does not exist');
    }

    // Convert empty string to null for optional fields
    const updateData = {
      ...validationResult.data,
      phone: validationResult.data.phone || null,
      title: validationResult.data.title || null,
      department: validationResult.data.department || null,
      emailType: validationResult.data.emailType || null,
      contactFormUrl: validationResult.data.contactFormUrl || null,
      firmId: validationResult.data.firmId || null,
    };

    // Update contact
    const updatedContact = await prisma.contact.update({
      where: { id: contactId },
      data: updateData,
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
    });

    return createSuccessResponse({
      contact: updatedContact,
    });
  } catch (error) {
    console.error('Error updating contact:', error);
    return createErrorResponse('Failed to update contact');
  }
}

/**
 * Delete contact
 */
export async function deleteContact(
  contactId: string
): Promise<ActionsResponse<{ message: string }>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Check if contact exists
    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
    });

    if (!contact) {
      return createErrorResponse('Contact not found');
    }

    // Delete contact (cascade will delete unlocks)
    await prisma.contact.delete({
      where: { id: contactId },
    });

    return createSuccessResponse({
      message: `Contact "${contact.firstName} ${contact.lastName}" deleted successfully`,
    });
  } catch (error) {
    console.error('Error deleting contact:', error);
    return createErrorResponse('Failed to delete contact');
  }
}
