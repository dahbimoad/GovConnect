// Re-export Prisma types as single source of truth
import type { User } from '@prisma/client';
import { UserRole, UserTier } from '@prisma/client';

// Re-export User type and enums
export type { User };
export { UserRole, UserTier };

// Type guard to check if a string is a valid UserRole
export function isValidUserRole(role: string): role is UserRole {
  return ['ADMIN', 'USER'].includes(role);
}

// Type guard to check if a string is a valid UserTier
export function isValidUserTier(tier: string): tier is UserTier {
  return ['FREE', 'PRO', 'ENTERPRISE'].includes(tier);
}

// Daily usage tracking
export type UserUsage = {
  userId: string;
  date: string;
  contactsUnlocked: number;
  limit: number;
};

// User with daily usage information included
export type UserWithUsage = User & {
  todayUsage: number;
  dailyLimit: number;
  remainingUnlocks: number;
};