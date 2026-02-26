import { HttpException } from './http.exception';

/**
 * Exception thrown when a request conflicts with the current state
 * HTTP Status: 409
 */
export class ConflictException extends HttpException {
  constructor(message: string, details?: any) {
    super(409, message, details, 'CONFLICT');
  }
}