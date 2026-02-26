/**
 * Standard success response structure
 */
export interface SuccessResponse<T = any> {
  /**
   * Indicates successful operation
   */
  success: true;

  /**
   * Response data
   */
  data: T;

  /**
   * Optional metadata (e.g., pagination info)
   */
  meta?: any;
}

/**
 * Standard error response structure
 */
export interface ErrorResponse {
  /**
   * Indicates failed operation
   */
  success: false;

  /**
   * Error details
   */
  error: {
    /**
     * Human-readable error message
     */
    message: string;

    /**
     * Optional error code for client handling
     */
    code?: string;

    /**
     * Optional additional error details
     */
    details?: any;

    /**
     * Optional field-specific errors (for validation)
     */
    fields?: Record<string, string[]>;
  };
}

/**
 * Union type for all API responses
 */
export type ApiResponse<T = any> = SuccessResponse<T> | ErrorResponse;