'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { revalidatePath } from 'next/cache';
import { TIER_LIMITS } from '@/lib/config/env';
import { UserTier } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';

/**
 * Get today's date in YYYY-MM-DD format (UTC)
 */
function getTodayDate(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

/**
 * Get tier limit based on user tier
 */
function getTierLimit(tier: UserTier): number {
  switch (tier) {
    case UserTier.FREE:
      return TIER_LIMITS.FREE;
    case UserTier.PRO:
      return TIER_LIMITS.PRO;
    case UserTier.ENTERPRISE:
      return TIER_LIMITS.ENTERPRISE;
    default:
      return TIER_LIMITS.FREE;
  }
}

export interface GetContactsParams {
  page: number;
  pageSize: number;
  search?: string;
  agencyId?: string;
  state?: string;
  type?: string;
  sortBy?: 'firstName' | 'lastName' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export interface ContactListItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  title: string | null;
  department: string | null;
  agencyId: string;
  agency: {
    id: string;
    name: string;
    state: string;
    type: string;
  };
  isUnlocked: boolean;
}

export interface GetContactsResponse {
  contacts: ContactListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Get all contacts with pagination, search, and filters
 * Accessible by all authenticated users
 */
export async function getContacts(
  params: GetContactsParams
): Promise<ActionsResponse<GetContactsResponse>> {
  try {
    const user = await requireDbUser();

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
        { agency: { name: { contains: search, mode: 'insensitive' } } },
      ];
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

    // Fetch contacts and total count
    const [contacts, total, userUnlocks] = await Promise.all([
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
              type: true,
            },
          },
        },
      }),
      prisma.contact.count({ where }),
      // Get all unlocked contacts for current user
      prisma.contactUnlock.findMany({
        where: { userId: user.id },
        select: { contactId: true },
      }),
    ]);

    const unlockedContactIds = new Set(userUnlocks.map((u) => u.contactId));

    // Mark which contacts are unlocked
    const contactsWithUnlockStatus = contacts.map((contact) => ({
      ...contact,
      isUnlocked: unlockedContactIds.has(contact.id),
    }));

    const totalPages = Math.ceil(total / pageSize);

    return createSuccessResponse({
      contacts: contactsWithUnlockStatus as ContactListItem[],
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return createErrorResponse('Failed to fetch contacts');
  }
}

export interface UnlockContactResponse {
  contact: ContactListItem;
  unlockCount: number;
  remaining: number;
}

/**
 * Unlock a contact - reveals full email and phone
 * Consumes 1 from daily limit
 */
export async function unlockContact(
  contactId: string
): Promise<ActionsResponse<UnlockContactResponse>> {
  try {
    const user = await requireDbUser();
    const today = getTodayDate();
    const limit = getTierLimit(user.tier);

    // Check if already unlocked
    const existingUnlock = await prisma.contactUnlock.findUnique({
      where: {
        userId_contactId: {
          userId: user.id,
          contactId,
        },
      },
    });

    if (existingUnlock) {
      // Already unlocked - just return the contact
      const contact = await prisma.contact.findUnique({
        where: { id: contactId },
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
      });

      if (!contact) {
        return createErrorResponse('Contact not found');
      }

      const usage = await prisma.dailyUsage.findUnique({
        where: {
          userId_date: {
            userId: user.id,
            date: today,
          },
        },
      });

      const unlockCount = usage?.unlockCount || 0;
      const remaining = Math.max(0, limit - unlockCount);

      return createSuccessResponse({
        contact: { ...contact, isUnlocked: true } as ContactListItem,
        unlockCount,
        remaining,
      });
    }

    // Get or create today's usage record
    const usage = await prisma.dailyUsage.upsert({
      where: {
        userId_date: {
          userId: user.id,
          date: today,
        },
      },
      update: {},
      create: {
        userId: user.id,
        date: today,
        unlockCount: 0,
      },
    });

    // Check if limit reached
    if (usage.unlockCount >= limit) {
      return createErrorResponse('Daily unlock limit reached. Upgrade to unlock more contacts.');
    }

    // Perform unlock in transaction
    const [, updatedUsage, contact] = await prisma.$transaction([
      // Create unlock record
      prisma.contactUnlock.create({
        data: {
          userId: user.id,
          contactId,
        },
      }),
      // Increment usage counter
      prisma.dailyUsage.update({
        where: {
          userId_date: {
            userId: user.id,
            date: today,
          },
        },
        data: {
          unlockCount: {
            increment: 1,
          },
        },
      }),
      // Get contact details
      prisma.contact.findUnique({
        where: { id: contactId },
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
      }),
    ]);

    if (!contact) {
      return createErrorResponse('Contact not found');
    }

    const remaining = Math.max(0, limit - updatedUsage.unlockCount);

    // Revalidate usage to update header
    revalidatePath('/');

    return createSuccessResponse({
      contact: { ...contact, isUnlocked: true } as ContactListItem,
      unlockCount: updatedUsage.unlockCount,
      remaining,
    });
  } catch (error) {
    console.error('Error unlocking contact:', error);
    return createErrorResponse('Failed to unlock contact');
  }
}
