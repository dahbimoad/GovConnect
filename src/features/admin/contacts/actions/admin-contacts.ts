'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';

export interface GetAdminContactsParams {
  page: number;
  pageSize: number;
  search?: string;
  agencyId?: string;
  emailType?: string;
  sortBy?: 'firstName' | 'lastName' | 'title' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface AdminContactListItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  title: string | null;
  department: string | null;
  emailType: string | null;
  contactFormUrl: string | null;
  agencyId: string;
  createdAt: Date;
  updatedAt: Date;
  agency: {
    id: string;
    name: string;
    state: string;
    stateCode: string | null;
    type: string;
  };
}

export interface GetAdminContactsResponse {
  contacts: AdminContactListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Get all contacts for admin with full email/phone (no obfuscation)
 * Admin-only access
 */
export async function getAdminContacts(
  params: GetAdminContactsParams
): Promise<ActionsResponse<GetAdminContactsResponse>> {
  try {
    const user = await requireDbUser();

    // Check admin permission
    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    const {
      page,
      pageSize,
      search,
      agencyId,
      emailType,
      sortBy = 'lastName',
      sortOrder = 'asc',
    } = params;

    // Build where clause
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } },
        { department: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (agencyId) {
      where.agencyId = agencyId;
    }

    if (emailType) {
      where.emailType = emailType;
    }

    // Fetch contacts and total count
    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { [sortBy]: sortOrder },
        include: {
          agency: {
            select: {
              id: true,
              name: true,
              state: true,
              stateCode: true,
              type: true,
            },
          },
        },
      }),
      prisma.contact.count({ where }),
    ]);

    const totalPages = Math.ceil(total / pageSize);

    return createSuccessResponse({
      contacts: contacts as AdminContactListItem[],
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    console.error('Error fetching admin contacts:', error);
    return createErrorResponse('Failed to fetch contacts');
  }
}

