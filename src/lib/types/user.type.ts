// Re-export Prisma types as single source of truth
import type { User } from '@prisma/client';
import { UserRole as PrismaUserRole, UserTier as PrismaUserTier, UserStatus as PrismaUserStatus } from '@prisma/client';

export type UserRole = PrismaUserRole;
export const UserRole = PrismaUserRole;

export type UserTier = PrismaUserTier;
export const UserTier = PrismaUserTier;

export type UserStatus = PrismaUserStatus;
export const UserStatus = PrismaUserStatus;

// Re-export User type
export type { User };

// Type guard to check if a string is a valid UserRole
export function isValidUserRole(role: string): role is UserRole {
  return Object.values(UserRole).includes(role as UserRole);
}

// Type guard to check if a string is a valid UserTier
export function isValidUserTier(tier: string): tier is UserTier {
  return Object.values(UserTier).includes(tier as UserTier);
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