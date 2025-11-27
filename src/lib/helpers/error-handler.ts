import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse } from './action-response';

/**
 * Enhanced error handler that provides specific error messages based on error type
 * Handles Prisma, Zod, and generic errors with appropriate user-friendly messages
 */
export function handleServerError<T>(
  error: unknown,
  fallbackMessage: string = 'An unexpected error occurred'
): ActionsResponse<T> {
  console.error('Server error:', error);

  // Handle Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        // Unique constraint violation
        const field = error.meta?.target as string[] | undefined;
        const fieldName = field?.[0] || 'field';
        return createErrorResponse(
          `A record with this ${fieldName} already exists. Please use a different value.`
        );
      
      case 'P2003':
        // Foreign key constraint violation
        return createErrorResponse(
          'Cannot complete this action because it references data that does not exist.'
        );
      
      case 'P2025':
        // Record not found
        return createErrorResponse(
          'The requested record was not found. It may have been deleted.'
        );
      
      case 'P2014':
        // Required relation violation
        return createErrorResponse(
          'Cannot delete this record because it is referenced by other data.'
        );
      
      case 'P2000':
        // Value too long for column
        return createErrorResponse(
          'The provided value is too long. Please use a shorter value.'
        );
      
      case 'P2011':
        // Null constraint violation
        return createErrorResponse(
          'A required field is missing. Please provide all required information.'
        );
      
      default:
        return createErrorResponse(
          `Database error: ${error.code}. Please try again or contact support.`
        );
    }
  }

  // Handle Prisma validation errors
  if (error instanceof Prisma.PrismaClientValidationError) {
    return createErrorResponse(
      'Invalid data provided. Please check your input and try again.'
    );
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const firstError = error.errors[0];
    return createErrorResponse(
      `Validation failed: ${firstError.message} (${firstError.path.join('.')})`
    );
  }

  // Handle standard Error objects
  if (error instanceof Error) {
    // Check for known error messages
    if (error.message.includes('Unauthorized')) {
      return createErrorResponse('You do not have permission to perform this action.');
    }
    
    if (error.message.includes('Not authenticated')) {
      return createErrorResponse('Please sign in to continue.');
    }

    // Return the error message if it seems user-friendly (not too technical)
    if (error.message.length < 100 && !error.message.includes('Error:')) {
      return createErrorResponse(error.message);
    }
  }

  // Generic fallback
  return createErrorResponse(fallbackMessage);
}

/**
 * Error handler specifically for CSV import operations
 */
export function handleImportError(
  error: unknown,
  operation: 'contacts' | 'agencies'
): ActionsResponse<never> {
  if (error instanceof Error && error.message.includes('CSV')) {
    return createErrorResponse(error.message);
  }

  return handleServerError(
    error,
    `Failed to import ${operation}. Please check your CSV format and try again.`
  );
}

/**
 * Error handler for authentication operations
 */
export function handleAuthError(error: unknown): ActionsResponse<never> {
  return handleServerError(
    error,
    'Authentication failed. Please try again or contact support.'
  );
}

/**
 * Error handler for Clerk API errors
 */
export function handleClerkError(error: unknown): ActionsResponse<never> {
  if (typeof error === 'object' && error !== null) {
    const clerkError = error as {
      clerkError?: boolean;
      errors?: Array<{ message?: string; longMessage?: string; code?: string }>;
    };

    if (clerkError.clerkError && clerkError.errors?.[0]) {
      const firstError = clerkError.errors[0];
      
      // Handle specific Clerk error codes
      if (firstError.code === 'duplicate_record') {
        return createErrorResponse(
          'This user already exists. Please use a different email address.'
        );
      }

      if (firstError.code === 'form_password_pwned') {
        return createErrorResponse(
          'This password has been found in a data breach. Please choose a different password.'
        );
      }

      if (firstError.code === 'rate_limit_exceeded') {
        return createErrorResponse(
          'Too many requests. Please wait a moment and try again.'
        );
      }

      return createErrorResponse(
        firstError.longMessage || firstError.message || 'Authentication error occurred'
      );
    }
  }

  return handleServerError(error, 'Failed to complete authentication operation');
}
