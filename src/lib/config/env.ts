
export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || 'GovConnect',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  env: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
} as const;
export const CLERK_CONFIG = {
  publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '',
  secretKey: process.env.CLERK_SECRET_KEY || '',
  webhookSecret: process.env.CLERK_WEBHOOK_SECRET || '',
  signInUrl: process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL || '/sign-in',
  signUpUrl: process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL || '/sign-up',
  afterSignInUrl: process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL || '/dashboard',
  afterSignUpUrl: process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL || '/dashboard',
} as const;
export const DATABASE_CONFIG = {
  url: process.env.DATABASE_URL || '',
  directUrl: process.env.DIRECT_DATABASE_URL,
} as const;
export const AI_CONFIG = {
  apiKey: process.env.GEMINI_API_KEY || '',
  model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  isConfigured: !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY_HERE'),
} as const;

export const TIER_LIMITS = {
  FREE: parseInt(process.env.TIER_LIMIT_FREE || '50', 10),
  PRO: parseInt(process.env.TIER_LIMIT_PRO || '500', 10),
  ENTERPRISE: parseInt(process.env.TIER_LIMIT_ENTERPRISE || '999999', 10),
} as const;

export const IMPORT_CONFIG = {
  MAX_FILE_SIZE: parseInt(process.env.MAX_IMPORT_FILE_SIZE || '5242880', 10), // 5MB in bytes
  MAX_FILE_SIZE_MB: parseInt(process.env.MAX_IMPORT_FILE_SIZE || '5242880', 10) / (1024 * 1024),
  ALLOWED_FILE_TYPES: ['.csv'] as const,
  ALLOWED_MIME_TYPES: ['text/csv', 'application/vnd.ms-excel'] as const,
} as const;

export const CACHE_CONFIG = {
  staleTime: 5 * 60 * 1000, // 5 minutes
  gcTime: 10 * 60 * 1000, // 10 minutes
  retry: 3,
  retryDelay: 1000, // 1 second
} as const;

// Run validation on import (server-side only)
if (typeof window === 'undefined') {
  import('./env-validation').then(({ runEnvValidation }) => {
    runEnvValidation();
  });
}
