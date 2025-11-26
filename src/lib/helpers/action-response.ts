import type { ActionsResponse } from '@/lib/types/actions.type';

/**
 * Create a standardized error response
 */
export function createErrorResponse<T>(error: string): ActionsResponse<T> {
  return {
    status: 'ERROR',
    statusCode: 400,
    message: error,
    data: null,
  };
}

/**
 * Create a standardized success response
 */
export function createSuccessResponse<T>(data: T): ActionsResponse<T> {
  return {
    status: 'SUCCESS',
    statusCode: 200,
    message: 'Success',
    data,
  };
}
