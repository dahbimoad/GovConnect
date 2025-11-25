/**
 * Environment Variable Validation
 * Validates required environment variables at startup
 */

import { CLERK_CONFIG, DATABASE_CONFIG } from './env';

type EnvValidationError = {
  variable: string;
  message: string;
};

/**
 * Validates that all required environment variables are set
 * Throws error if any are missing
 */
export function validateEnv(): void {
  const errors: EnvValidationError[] = [];

  // Validate Clerk Configuration
  if (!CLERK_CONFIG.publishableKey) {
    errors.push({
      variable: 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
      message: 'Clerk publishable key is required. Get it from https://dashboard.clerk.com',
    });
  }

  if (!CLERK_CONFIG.secretKey) {
    errors.push({
      variable: 'CLERK_SECRET_KEY',
      message: 'Clerk secret key is required. Get it from https://dashboard.clerk.com',
    });
  }

  // Database URL is critical
  if (!DATABASE_CONFIG.url) {
    errors.push({
      variable: 'DATABASE_URL',
      message: 'Database URL is required. Configure your PostgreSQL connection string.',
    });
  }

  // Throw if any errors
  if (errors.length > 0) {
    const errorMessage = errors
      .map((err) => `❌ ${err.variable}: ${err.message}`)
      .join('\n');
    
    throw new Error(
      `\n\n🚨 Environment Configuration Error:\n\n${errorMessage}\n\nPlease check your .env file.\n`
    );
  }
}

/**
 * Validates webhook configuration (optional, but warns if missing)
 */
export function validateWebhookConfig(): void {
  if (!CLERK_CONFIG.webhookSecret && process.env.NODE_ENV === 'production') {
    console.warn(
      '⚠️  CLERK_WEBHOOK_SECRET is not set. User sync via webhooks will not work in production.'
    );
  }
}

/**
 * Run all validations
 */
export function runEnvValidation(): void {
  try {
    validateEnv();
    validateWebhookConfig();
    console.log('✅ Environment variables validated successfully');
  } catch (error) {
    console.error(error);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1); // Exit in production if env is invalid
    }
  }
}
