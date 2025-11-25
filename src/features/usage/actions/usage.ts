// TODO: Implement usage tracking with Prisma
// - getDailyUsage(userId: string, date: string)
// - trackUnlock(userId: string, contactId: string)
// - getRemainingUnlocks(userId: string, tier: UserTier)
// - resetDailyUsage() - cron job to reset at midnight

import { UserTier } from "@/lib/types/user.type";
import { TIER_LIMITS as ENV_TIER_LIMITS } from "@/lib/config/env";

// Daily limits per tier (from environment variables)
export const TIER_LIMITS: Record<UserTier, number> = {
  [UserTier.FREE]: ENV_TIER_LIMITS.FREE,
  [UserTier.PRO]: ENV_TIER_LIMITS.PRO,
  [UserTier.ENTERPRISE]: ENV_TIER_LIMITS.ENTERPRISE,
};

export type DailyUsage = {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  contactsUnlocked: number;
  createdAt: Date;
  updatedAt: Date;
};

export {}
