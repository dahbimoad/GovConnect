'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';
import { startOfDay, endOfDay, subDays } from 'date-fns';

export interface UsageHistoryItem {
  id: string;
  contactName: string;
  contactEmail: string;
  agencyName: string;
  agencyState: string;
  unlockedAt: Date;
}

export interface GetUsageHistoryParams {
  page: number;
  pageSize: number;
  startDate?: Date;
  endDate?: Date;
  search?: string;
}

export interface GetUsageHistoryResponse {
  history: UsageHistoryItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Get user's usage history with pagination and filters
 */
export async function getUserUsageHistory(
  params: GetUsageHistoryParams
): Promise<ActionsResponse<GetUsageHistoryResponse>> {
  try {
    const user = await requireDbUser();
    const { page = 1, pageSize = 10, startDate, endDate, search } = params;

    // Build where clause
    const where: {
      userId: string;
      unlockedAt?: { gte?: Date; lte?: Date };
      OR?: Array<{ contact: { firstName: { contains: string; mode: 'insensitive' } } } | { contact: { lastName: { contains: string; mode: 'insensitive' } } } | { contact: { agency: { name: { contains: string; mode: 'insensitive' } } } }>;
    } = {
      userId: user.id,
    };

    // Date range filter
    if (startDate || endDate) {
      where.unlockedAt = {};
      if (startDate) where.unlockedAt.gte = startOfDay(startDate);
      if (endDate) where.unlockedAt.lte = endOfDay(endDate);
    }

    // Search filter
    if (search && search.trim()) {
      where.OR = [
        { contact: { firstName: { contains: search, mode: 'insensitive' } } },
        { contact: { lastName: { contains: search, mode: 'insensitive' } } },
        { contact: { agency: { name: { contains: search, mode: 'insensitive' } } } },
      ];
    }

    // Fetch history and total count in parallel
    const [history, total] = await Promise.all([
      prisma.contactUnlock.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { unlockedAt: 'desc' },
        select: {
          id: true,
          unlockedAt: true,
          contact: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              agency: {
                select: {
                  name: true,
                  state: true,
                },
              },
            },
          },
        },
      }),
      prisma.contactUnlock.count({ where }),
    ]);

    const totalPages = Math.ceil(total / pageSize);

    return createSuccessResponse({
      history: history.map((item) => ({
        id: item.id,
        contactName: `${item.contact.firstName} ${item.contact.lastName}`,
        contactEmail: item.contact.email,
        agencyName: item.contact.agency.name,
        agencyState: item.contact.agency.state,
        unlockedAt: item.unlockedAt,
      })),
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    console.error('Error fetching usage history:', error);
    return createErrorResponse('Failed to fetch usage history');
  }
}

/**
 * Get user's all-time usage statistics
 */
export async function getUserStats(): Promise<ActionsResponse<{
  totalUnlocks: number;
  uniqueAgencies: number;
  firstUnlockDate: Date | null;
  last7DaysUnlocks: number;
  last30DaysUnlocks: number;
}>> {
  try {
    const user = await requireDbUser();
    const now = new Date();
    const sevenDaysAgo = subDays(now, 7);
    const thirtyDaysAgo = subDays(now, 30);

    const [
      totalUnlocks,
      uniqueAgencies,
      firstUnlock,
      last7Days,
      last30Days,
    ] = await Promise.all([
      prisma.contactUnlock.count({ where: { userId: user.id } }),
      prisma.contactUnlock.findMany({
        where: { userId: user.id },
        select: { contact: { select: { agencyId: true } } },
        distinct: ['contactId'],
      }),
      prisma.contactUnlock.findFirst({
        where: { userId: user.id },
        orderBy: { unlockedAt: 'asc' },
        select: { unlockedAt: true },
      }),
      prisma.contactUnlock.count({
        where: {
          userId: user.id,
          unlockedAt: { gte: sevenDaysAgo },
        },
      }),
      prisma.contactUnlock.count({
        where: {
          userId: user.id,
          unlockedAt: { gte: thirtyDaysAgo },
        },
      }),
    ]);

    // Count unique agencies
    const uniqueAgencyIds = new Set(
      uniqueAgencies.map((u) => u.contact.agencyId)
    );

    return createSuccessResponse({
      totalUnlocks,
      uniqueAgencies: uniqueAgencyIds.size,
      firstUnlockDate: firstUnlock?.unlockedAt || null,
      last7DaysUnlocks: last7Days,
      last30DaysUnlocks: last30Days,
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return createErrorResponse('Failed to fetch user stats');
  }
}

/**
 * Export user's usage history as CSV data
 */
export async function exportUsageHistory(params: {
  startDate?: Date;
  endDate?: Date;
}): Promise<ActionsResponse<string>> {
  try {
    const user = await requireDbUser();
    const { startDate, endDate } = params;

    const where: {
      userId: string;
      unlockedAt?: { gte?: Date; lte?: Date };
    } = {
      userId: user.id,
    };

    if (startDate || endDate) {
      where.unlockedAt = {};
      if (startDate) where.unlockedAt.gte = startOfDay(startDate);
      if (endDate) where.unlockedAt.lte = endOfDay(endDate);
    }

    const history = await prisma.contactUnlock.findMany({
      where,
      orderBy: { unlockedAt: 'desc' },
      select: {
        unlockedAt: true,
        contact: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            title: true,
            department: true,
            agency: {
              select: {
                name: true,
                state: true,
                type: true,
                county: true,
              },
            },
          },
        },
      },
    });

    // Generate CSV content
    const headers = [
      'Date',
      'Contact Name',
      'Email',
      'Phone',
      'Title',
      'Department',
      'Agency',
      'State',
      'Type',
      'County',
    ];

    const rows = history.map((item) => [
      item.unlockedAt.toISOString(),
      `${item.contact.firstName} ${item.contact.lastName}`,
      item.contact.email,
      item.contact.phone || '',
      item.contact.title || '',
      item.contact.department || '',
      item.contact.agency.name,
      item.contact.agency.state,
      item.contact.agency.type,
      item.contact.agency.county || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    return createSuccessResponse(csvContent);
  } catch (error) {
    console.error('Error exporting usage history:', error);
    return createErrorResponse('Failed to export usage history');
  }
}
