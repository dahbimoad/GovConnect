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
  state?: string;
  type?: string;
  sortBy?: 'firstName' | 'lastName' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface AdminContactListItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  title: string | null;
  createdAt: Date;
  agency: {
    id: string;
    name: string;
    state: string;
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
 * Get all contacts for admin - Clean list view
 */
export async function getAdminContacts(
  params: GetAdminContactsParams
): Promise<ActionsResponse<GetAdminContactsResponse>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    const {
      page,
      pageSize,
      search,
      agencyId,
      state,
      type,
      sortBy = 'lastName',
      sortOrder = 'asc',
    } = params;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (search) {
      // Split search into words for full name matching
      const searchWords = search.trim().split(/\s+/);
      
      if (searchWords.length > 1) {
        // Multiple words: search across firstName AND lastName
        where.AND = searchWords.map(word => ({
          OR: [
            { firstName: { contains: word, mode: 'insensitive' } },
            { lastName: { contains: word, mode: 'insensitive' } },
            { email: { contains: word, mode: 'insensitive' } },
            { title: { contains: word, mode: 'insensitive' } },
            { agency: { name: { contains: word, mode: 'insensitive' } } },
          ],
        }));
      } else {
        // Single word: search in any field including agency name
        where.OR = [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { title: { contains: search, mode: 'insensitive' } },
          { agency: { name: { contains: search, mode: 'insensitive' } } },
        ];
      }
    }

    if (agencyId) {
      where.agencyId = agencyId;
    }

    if (state) {
      where.agency = { ...where.agency, state };
    }

    if (type) {
      where.agency = { ...where.agency, type };
    }

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { [sortBy]: sortOrder },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          title: true,
          createdAt: true,
          agency: {
            select: {
              id: true,
              name: true,
              state: true,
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

/**
 * Get single contact with ALL details
 */
export async function getContactDetails(
  contactId: string
): Promise<ActionsResponse<{
  contact: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    title: string | null;
    department: string | null;
    emailType: string | null;
    contactFormUrl: string | null;
    firmId: string | null;
    createdAt: Date;
    updatedAt: Date;
    agency: {
      id: string;
      name: string;
      state: string;
      stateCode: string | null;
      type: string;
      county: string | null;
    };
  };
}>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      include: {
        agency: {
          select: {
            id: true,
            name: true,
            state: true,
            stateCode: true,
            type: true,
            county: true,
          },
        },
      },
    });

    if (!contact) {
      return createErrorResponse('Contact not found');
    }

    return createSuccessResponse({ contact });
  } catch (error) {
    console.error('Error fetching contact details:', error);
    return createErrorResponse('Failed to fetch contact details');
  }
}
