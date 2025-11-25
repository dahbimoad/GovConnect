/**
 * Usage Tracking Actions
 * TODO: Implement usage tracking with Prisma
 * - getDailyUsage(userId: string, date: string)
 * - trackUnlock(userId: string, contactId: string)
 * - getRemainingUnlocks(userId: string, tier: UserTier)
 * - resetDailyUsage() - cron job to reset at midnight
 */

import { UserTier } from '@/lib/types/user.type';
import { TIER_LIMITS } from '@/lib/config/env';

// Re-export tier limits for convenience
export { TIER_LIMITS };

export type DailyUsage = {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  contactsUnlocked: number;
  createdAt: Date;
  updatedAt: Date;
};

export {}
