/**
 * Dashboard Actions
 * Server actions for fetching dashboard statistics
 */

'use server';

import { requireDbUser } from '@/lib/auth/user';
import { prisma } from '@/lib/prisma';
import { getDailyUsage } from '@/features/usage/actions/usage';
import { startOfDay } from 'date-fns';

export type DashboardStats = {
  totalAgencies: number;
  totalContacts: number;
  unlockedToday: number;
  remainingUnlocks: number;
  tierLimit: number;
  recentUnlocks: Array<{
    id: string;
    contactName: string;
    agencyName: string;
    unlockedAt: Date;
  }>;
};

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
      take: 5,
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
