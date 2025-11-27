/**
 * Centralized Environment Configuration
 * All environment variables should be accessed through this file
 */

export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || 'GovConnect',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  env: process.env.NODE_ENV || 'development',
} as const;

// Clerk Authentication Config
export const CLERK_CONFIG = {
  publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '',
  secretKey: process.env.CLERK_SECRET_KEY || '',
  webhookSecret: process.env.CLERK_WEBHOOK_SECRET || '',
  signInUrl: process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL || '/sign-in',
  signUpUrl: process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL || '/sign-up',
  afterSignInUrl: process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL || '/dashboard',
  afterSignUpUrl: process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL || '/dashboard',
} as const;

// Database Config
export const DATABASE_CONFIG = {
  url: process.env.DATABASE_URL || '',
  directUrl: process.env.DIRECT_DATABASE_URL,
} as const;

// Tier Limits Config
export const TIER_LIMITS = {
  FREE: parseInt(process.env.TIER_LIMIT_FREE || '50', 10),
  PRO: parseInt(process.env.TIER_LIMIT_PRO || '500', 10),
  ENTERPRISE: parseInt(process.env.TIER_LIMIT_ENTERPRISE || '999999', 10),
} as const;

// Import/Upload Config
export const IMPORT_CONFIG = {
  MAX_FILE_SIZE: parseInt(process.env.MAX_IMPORT_FILE_SIZE || '5242880', 10), // 5MB in bytes
  ALLOWED_FILE_TYPES: ['.csv'] as const,
} as const;

// React Query Config
// React Query Config
export const CACHE_CONFIG = {
  staleTime: 300000, // 5 minutes
  gcTime: 600000, // 10 minutes
  retry: 3,
  retryDelay: 1000,
} as const;

// Run validation on import (server-side only)
if (typeof window === 'undefined') {
  import('./env-validation').then(({ runEnvValidation }) => {
    runEnvValidation();
  });
}
