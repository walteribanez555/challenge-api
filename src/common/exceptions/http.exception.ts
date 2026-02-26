/**
 * Base HTTP exception class for all API errors
 */
export class HttpException extends Error {
  /**
   * HTTP status code
   */
  public readonly statusCode: number;

  /**
   * Additional error details
   */
  public readonly details?: any;

  /**
   * Error code for client-side handling
   */
  public readonly code?: string;

  constructor(statusCode: number, message: string, details?: any, code?: string) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
    this.code = code;

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  /**
   * Convert exception to JSON response format
   */
  toJSON() {
    return {
        message: this.message,
        code: this.code,
        details: this.details,
    };
  }
}