// GovConnect User Roles (Admin vs Regular User)
export enum UserRole {
  ADMIN = "admin",
  USER = "user",
}

// GovConnect Subscription Tiers
export enum UserTier {
  FREE = "free",
  PRO = "pro",
  ENTERPRISE = "enterprise",
}

// Basic user profile (will be extended with Clerk data)
export type UserProfile = {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  tier: UserTier;
  role: UserRole;
};

// Daily usage tracking
export type UserUsage = {
  userId: string;
  date: string;
  contactsUnlocked: number;
  limit: number;
};