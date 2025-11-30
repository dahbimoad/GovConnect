'use server';

import { requireDbUser } from '@/lib/auth/user';
import { prisma } from '@/lib/prisma';
import { UserRole } from '@prisma/client';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';
import { PAGINATION } from '@/lib/constants/query';

interface AdminStats {
  totalUsers: number;
  totalAgencies: number;
  totalContacts: number;
  totalUnlocks: number;
  activeUsersToday: number;
  
  // Growth metrics
  newUsersThisMonth: number;
  unlocksThisMonth: number;
  
  // Tier breakdown
  tierDistribution: {
    FREE: number;
    PRO: number;
    ENTERPRISE: number;
  };
  
  // User growth over last 6 months
  userGrowth: {
    month: string;
    users: number;
  }[];
  
  // Unlock activity over last 7 days
  unlockActivity: {
    date: string;
    unlocks: number;
  }[];
  
  // Top agencies by unlock count
  topAgenciesByUnlocks: {
    agencyName: string;
    unlocks: number;
  }[];
  
  // Top regions by unlock count
  topRegionsByUnlocks: {
    state: string;
    unlocks: number;
  }[];
  
  // Unlocks by user tier
  unlocksByTier: {
    FREE: number;
    PRO: number;
    ENTERPRISE: number;
  };
  
  // Geographic distribution - top 10 states by agency count
  geographicDistribution: {
    state: string;
    agencyCount: number;
    contactCount: number;
  }[];
  
  // Recent activity
  recentUsers: {
    id: string;
    name: string;
    email: string;
    tier: string;
    createdAt: Date;
  }[];
  
  recentUnlocks: {
    id: string;
    userName: string;
    contactName: string;
    agencyName: string;
    unlockedAt: Date;
  }[];
}

/**
 * Get comprehensive admin dashboard statistics
 * Only accessible by admins
 */
export async function getAdminDashboardStats(): Promise<ActionsResponse<AdminStats>> {
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    // Parallel queries for performance
    const [
      totalUsers,
      totalAgencies,
      totalContacts,
      totalUnlocks,
      activeUsersToday,
      newUsersThisMonth,
      unlocksThisMonth,
      tierCounts,
      recentUsersData,
      recentUnlocksData,
    ] = await Promise.all([
      // Basic counts
      prisma.user.count(),
      prisma.agency.count(),
      prisma.contact.count(),
      prisma.contactUnlock.count(),
      
      // Active users today (users who unlocked today)
      prisma.contactUnlock.findMany({
        where: {
          unlockedAt: {
            gte: todayStart,
          },
        },
        select: {
          userId: true,
        },
        distinct: ['userId'],
      }).then(users => users.length),
      
      // New users this month
      prisma.user.count({
        where: {
          createdAt: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
      }),
      
      // Unlocks this month
      prisma.contactUnlock.count({
        where: {
          unlockedAt: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
      }),
      
      // Tier distribution
      prisma.user.groupBy({
        by: ['tier'],
        where: {
          role: UserRole.USER,
        },
        _count: {
          tier: true,
        },
      }),
      
      // Recent users
      prisma.user.findMany({
        take: PAGINATION.SMALL_PAGE_SIZE,
        orderBy: {
          createdAt: 'desc',
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          tier: true,
          createdAt: true,
        },
      }),
      
      // Recent unlocks
      prisma.contactUnlock.findMany({
        take: PAGINATION.DEFAULT_PAGE_SIZE,
        orderBy: {
          unlockedAt: 'desc',
        },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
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
      }),
    ]);

    // Calculate tier distribution
    const tierDistribution = {
      FREE: 0,
      PRO: 0,
      ENTERPRISE: 0,
    };
    
    tierCounts.forEach((item) => {
      tierDistribution[item.tier] = item._count.tier;
    });

    // User growth over last 6 months
    const userGrowth = await Promise.all(
      Array.from({ length: 6 }, async (_, i) => {
        const monthDate = subMonths(now, 5 - i);
        const start = startOfMonth(monthDate);
        const end = endOfMonth(monthDate);
        
        const count = await prisma.user.count({
          where: {
            createdAt: {
              gte: start,
              lte: end,
            },
          },
        });
        
        return {
          month: format(monthDate, 'MMM'),
          users: count,
        };
      })
    );

    // Unlock activity over last 7 days
    const unlockActivity = await Promise.all(
      Array.from({ length: 7 }, async (_, i) => {
        const date = new Date(now);
        date.setDate(date.getDate() - (6 - i));
        date.setHours(0, 0, 0, 0);
        
        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);
        
        const count = await prisma.contactUnlock.count({
          where: {
            unlockedAt: {
              gte: date,
              lt: nextDay,
            },
          },
        });
        
        return {
          date: format(date, 'EEE'),
          unlocks: count,
        };
      })
    );

    // Top agencies by unlock count
    const topAgencies = await prisma.contactUnlock.groupBy({
      by: ['contactId'],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: PAGINATION.SMALL_PAGE_SIZE,
    });

    const topAgenciesByUnlocks = await Promise.all(
      topAgencies.map(async (item) => {
        const contact = await prisma.contact.findUnique({
          where: { id: item.contactId },
          include: {
            agency: {
              select: {
                name: true,
              },
            },
          },
        });
        
        return {
          agencyName: contact?.agency.name || 'Unknown',
          unlocks: item._count.id,
        };
      })
    );

    // Top 5 regions/states by unlock count
    const regionUnlocks = await prisma.contactUnlock.findMany({
      include: {
        contact: {
          include: {
            agency: {
              select: {
                state: true,
              },
            },
          },
        },
      },
    });

    const stateUnlockMap = new Map<string, number>();
    regionUnlocks.forEach((unlock) => {
      const state = unlock.contact.agency.state;
      stateUnlockMap.set(state, (stateUnlockMap.get(state) || 0) + 1);
    });

    const topRegionsByUnlocks = Array.from(stateUnlockMap.entries())
      .map(([state, unlocks]) => ({ state, unlocks }))
      .sort((a, b) => b.unlocks - a.unlocks)
      .slice(0, 5);

    // Unlocks by user tier
    const unlocksByTierData = await prisma.contactUnlock.findMany({
      include: {
        user: {
          select: {
            tier: true,
          },
        },
      },
    });

    const unlocksByTier = {
      FREE: unlocksByTierData.filter(u => u.user.tier === 'FREE').length,
      PRO: unlocksByTierData.filter(u => u.user.tier === 'PRO').length,
      ENTERPRISE: unlocksByTierData.filter(u => u.user.tier === 'ENTERPRISE').length,
    };

    // Geographic distribution - top states by agency count
    const stateStats = await prisma.agency.groupBy({
      by: ['state'],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: PAGINATION.DEFAULT_PAGE_SIZE,
    });

    const geographicDistribution = await Promise.all(
      stateStats.map(async (stat) => {
        const contactCount = await prisma.contact.count({
          where: {
            agency: {
              state: stat.state,
            },
          },
        });
        
        return {
          state: stat.state,
          agencyCount: stat._count.id,
          contactCount,
        };
      })
    );

    // Format recent users
    const recentUsers = recentUsersData.map(user => ({
      id: user.id,
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Anonymous',
      email: user.email,
      tier: user.tier,
      createdAt: user.createdAt,
    }));

    // Format recent unlocks
    const recentUnlocks = recentUnlocksData.map(unlock => ({
      id: unlock.id,
      userName: `${unlock.user.firstName || ''} ${unlock.user.lastName || ''}`.trim() || 'Anonymous',
      contactName: `${unlock.contact.firstName} ${unlock.contact.lastName}`,
      agencyName: unlock.contact.agency.name,
      unlockedAt: unlock.unlockedAt,
    }));

    const stats: AdminStats = {
      totalUsers,
      totalAgencies,
      totalContacts,
      totalUnlocks,
      activeUsersToday,
      newUsersThisMonth,
      unlocksThisMonth,
      tierDistribution,
      userGrowth,
      unlockActivity,
      topAgenciesByUnlocks,
      topRegionsByUnlocks,
      unlocksByTier,
      geographicDistribution,
      recentUsers,
      recentUnlocks,
    };

    return createSuccessResponse(stats);
  } catch (error) {
    console.error('Error fetching admin dashboard stats:', error);
    return createErrorResponse('Failed to fetch admin dashboard statistics');
  }
}

