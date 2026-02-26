import { HttpException } from './http.exception';

/**
 * Exception thrown for validation errors
 * HTTP Status: 422
 */
export class ValidationException extends HttpException {
  constructor(message: string, errors: Record<string, string[]>) {
    super(422, message, { fields: errors }, 'VALIDATION_ERROR');
  }
}