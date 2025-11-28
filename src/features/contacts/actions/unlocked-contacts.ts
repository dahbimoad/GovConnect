'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';

export interface GetUnlockedContactsParams {
  page: number;
  pageSize: number;
  search?: string;
  agencyId?: string;
  state?: string;
  type?: string;
  sortBy?: 'recent' | 'firstName' | 'lastName' | 'agency';
  sortOrder?: 'asc' | 'desc';
}

export interface UnlockedContactItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  title: string | null;
  department: string | null;
  agency: {
    id: string;
    name: string;
    state: string;
    type: string;
  };
  unlockedAt: Date;
}

export interface GetUnlockedContactsResponse {
  contacts: UnlockedContactItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Get all contacts that the user has unlocked
 * Returns full contact information with unlock timestamp
 */
export async function getUnlockedContacts(
  params: GetUnlockedContactsParams
): Promise<ActionsResponse<GetUnlockedContactsResponse>> {
  try {
    const user = await requireDbUser();

    const {
      page,
      pageSize,
      search,
      agencyId,
      state,
      type,
      sortBy = 'recent',
      sortOrder = 'desc',
    } = params;

    // Build where clause for contact unlocks
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {
      userId: user.id,
    };

    // Add search filters if provided
    if (search || agencyId || state || type) {
      where.contact = {};
      
      if (search) {
        where.contact.OR = [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { title: { contains: search, mode: 'insensitive' } },
          { department: { contains: search, mode: 'insensitive' } },
          { agency: { name: { contains: search, mode: 'insensitive' } } },
        ];
      }

      if (agencyId) {
        where.contact.agencyId = agencyId;
      }

      if (state || type) {
        where.contact.agency = { ...where.contact.agency };
        if (state) {
          where.contact.agency.state = state;
        }
        if (type) {
          where.contact.agency.type = type;
        }
      }
    }

    // Determine sort order
    let orderBy = {};
    if (sortBy === 'recent') {
      orderBy = { unlockedAt: sortOrder };
    } else if (sortBy === 'firstName' || sortBy === 'lastName') {
      orderBy = { contact: { [sortBy]: sortOrder } };
    } else if (sortBy === 'agency') {
      orderBy = { contact: { agency: { name: sortOrder } } };
    }

    // Fetch unlocked contacts and total count
    const [unlocks, total] = await Promise.all([
      prisma.contactUnlock.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy,
        include: {
          contact: {
            include: {
              agency: {
                select: {
                  id: true,
                  name: true,
                  state: true,
                  type: true,
                },
              },
            },
          },
        },
      }),
      prisma.contactUnlock.count({ where }),
    ]);

    const totalPages = Math.ceil(total / pageSize);

    // Map to response format
    const contacts: UnlockedContactItem[] = unlocks.map((unlock) => ({
      id: unlock.contact.id,
      firstName: unlock.contact.firstName,
      lastName: unlock.contact.lastName,
      email: unlock.contact.email,
      phone: unlock.contact.phone,
      title: unlock.contact.title,
      department: unlock.contact.department,
      agency: unlock.contact.agency,
      unlockedAt: unlock.unlockedAt,
    }));

    return createSuccessResponse({
      contacts,
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    console.error('Error fetching unlocked contacts:', error);
    return createErrorResponse('Failed to fetch unlocked contacts');
  }
}

/**
 * Get statistics about user's unlocked contacts
 */
export async function getUnlockedContactsStats(): Promise<
  ActionsResponse<{
    totalUnlocked: number;
    unlockedToday: number;
    uniqueAgencies: number;
  }>
> {
  try {
    const user = await requireDbUser();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalUnlocked, unlockedToday, uniqueAgencies] = await Promise.all([
      prisma.contactUnlock.count({
        where: { userId: user.id },
      }),
      prisma.contactUnlock.count({
        where: {
          userId: user.id,
          unlockedAt: { gte: today },
        },
      }),
      prisma.contactUnlock.findMany({
        where: { userId: user.id },
        select: {
          contact: {
            select: {
              agencyId: true,
            },
          },
        },
        distinct: ['contactId'],
      }),
    ]);

    // Count unique agencies
    const agencyIds = new Set(uniqueAgencies.map((u) => u.contact.agencyId));

    return createSuccessResponse({
      totalUnlocked,
      unlockedToday,
      uniqueAgencies: agencyIds.size,
    });
  } catch (error) {
    console.error('Error fetching unlock stats:', error);
    return createErrorResponse('Failed to fetch unlock stats');
  }
}

