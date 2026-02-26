import { SuccessResponse, ErrorResponse } from '../interfaces';

/**
 * Format a successful API response
 * @param data Response data
 * @param meta Optional metadata
 * @returns Formatted success response
 */
export function formatSuccessResponse<T>(data: T, meta?: any): SuccessResponse<T> {
  const response: SuccessResponse<T> = {
    success: true,
    data,
  };

  if (meta) {
    response.meta = meta;
  }

  return response;
}

/**
 * Format an error API response
 * @param message Error message
 * @param code Optional error code
 * @param details Optional error details
 * @returns Formatted error response
 */
export function formatErrorResponse(
  message: string,
  code?: string,
  details?: any
): ErrorResponse {
  return {
    success: false,
    error: {
      message,
      ...(code && { code }),
      ...(details && { details }),
    },
  };
}

/**
 * Format validation error response
 * @param message Error message
 * @param fields Field-specific errors
 * @returns Formatted validation error response
 */
export function formatValidationErrorResponse(
  message: string,
  fields: Record<string, string[]>
): ErrorResponse {
  return {
    success: false,
    error: {
      message,
      code: 'VALIDATION_ERROR',
      fields,
    },
  };
}