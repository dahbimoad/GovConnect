'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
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

export interface DailyUsageData {
  unlockCount: number;
  limit: number;
  remaining: number;
  date: Date;
}

/**
 * Get current user's daily usage stats
 */
export async function getDailyUsage(): Promise<ActionsResponse<DailyUsageData>> {
  try {
    const user = await requireDbUser();
    const today = getTodayDate();

    // Get or create today's usage record
    const usage = await prisma.dailyUsage.findUnique({
      where: {
        userId_date: {
          userId: user.id,
          date: today,
        },
      },
    });

    const unlockCount = usage?.unlockCount || 0;
    const limit = getTierLimit(user.tier);
    const remaining = Math.max(0, limit - unlockCount);

    return createSuccessResponse({
      unlockCount,
      limit,
      remaining,
      date: today,
    });
  } catch (error) {
    console.error('Error getting daily usage:', error);
    return createErrorResponse('Failed to get daily usage');
  }
}

export interface UnlockCheckData {
  canUnlock: boolean;
  reason?: string;
  unlockCount: number;
  limit: number;
}

/**
 * Check if user can unlock a contact
 */
export async function canUnlockContact(contactId: string): Promise<ActionsResponse<UnlockCheckData>> {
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
      return createSuccessResponse({
        canUnlock: true,
        reason: 'Already unlocked',
        unlockCount: 0,
        limit,
      });
    }

    // Get today's usage
    const usage = await prisma.dailyUsage.findUnique({
      where: {
        userId_date: {
          userId: user.id,
          date: today,
        },
      },
    });

    const unlockCount = usage?.unlockCount || 0;

    // Check if limit reached
    if (unlockCount >= limit) {
      return createSuccessResponse({
        canUnlock: false,
        reason: 'Daily limit reached',
        unlockCount,
        limit,
      });
    }

    return createSuccessResponse({
      canUnlock: true,
      unlockCount,
      limit,
    });
  } catch (error) {
    console.error('Error checking unlock eligibility:', error);
    return createErrorResponse('Failed to check unlock eligibility');
  }
}

/**
 * Upgrade or change user's tier (simulated without payment processing)
 * Allows: FREE -> PRO, PRO -> ENTERPRISE, ENTERPRISE -> FREE (cancel)
 */
export async function upgradeUserTier(tier: UserTier): Promise<ActionsResponse<{ tier: UserTier }>> {
  try {
    const user = await requireDbUser();

    // Validate tier
    if (!Object.values(UserTier).includes(tier)) {
      return createErrorResponse('Invalid tier');
    }

    // Prevent same tier
    if (tier === user.tier) {
      return createErrorResponse('You are already on this tier');
    }

    const tierHierarchy = {
      [UserTier.FREE]: 0,
      [UserTier.PRO]: 1,
      [UserTier.ENTERPRISE]: 2,
    };

    // Only allow upgrades OR cancellation (ENTERPRISE -> FREE)
    const isUpgrade = tierHierarchy[tier] > tierHierarchy[user.tier];
    const isCancellation = user.tier === UserTier.ENTERPRISE && tier === UserTier.FREE;

    if (!isUpgrade && !isCancellation) {
      return createErrorResponse('Invalid tier change');
    }

    // Update user tier
    await prisma.user.update({
      where: { id: user.id },
      data: { tier },
    });

    return createSuccessResponse({ tier });
  } catch (error) {
    console.error('Error changing user tier:', error);
    return createErrorResponse('Failed to change tier');
  }
}
