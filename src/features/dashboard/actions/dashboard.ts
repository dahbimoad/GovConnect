/**
 * Dashboard Actions
 * Server actions for fetching dashboard statistics
 */

'use server';

import { requireDbUser } from '@/lib/auth/user';
import { prisma } from '@/lib/prisma';
import { getDailyUsage } from '@/features/usage/actions/usage';
import { PAGINATION } from '@/lib/constants/query';
import { startOfDay } from 'date-fns';
import type { DashboardStats } from '../types/dashboard-actions.types';

export async function getDashboardStats(): Promise<DashboardStats> {
  const user = await requireDbUser();

  const today = startOfDay(new Date());

  // Fetch all stats in parallel
  const [totalAgencies, totalContacts, usageResponse, recentUnlocks] = await Promise.all([
    prisma.agency.count(),
    prisma.contact.count(),
    getDailyUsage(),
    prisma.contactUnlock.findMany({
      where: {
        userId: user.id,
        unlockedAt: {
          gte: today,
        },
      },
      select: {
        id: true,
        unlockedAt: true,
        contact: {
          select: {
            firstName: true,
            lastName: true,
            agency: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        unlockedAt: 'desc',
      },
      take: PAGINATION.SMALL_PAGE_SIZE,
    }),
  ]);

  // Extract usage data from response
  const usage = usageResponse.status === 'SUCCESS' ? usageResponse.data! : {
    unlockCount: 0,
    remaining: 0,
    limit: 0,
    date: today,
  };

  return {
    totalAgencies,
    totalContacts,
    unlockedToday: usage.unlockCount,
    remainingUnlocks: usage.remaining,
    tierLimit: usage.limit,
    recentUnlocks: recentUnlocks.map((unlock) => ({
      id: unlock.id,
      contactName: `${unlock.contact.firstName} ${unlock.contact.lastName}`,
      agencyName: unlock.contact.agency.name,
      unlockedAt: unlock.unlockedAt,
    })),
  };
}
