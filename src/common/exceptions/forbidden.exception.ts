import { HttpException } from './http.exception';

/**
 * Exception for 403 Forbidden errors
 * 
 * Used when the client's identity is known but they don't have access rights
 * to the requested resource. Unlike 401, the client is authenticated.
 */
export class ForbiddenException extends HttpException {
  constructor(message: string = 'Forbidden', details?: any) {
    super(403, message, details, 'FORBIDDEN');
  }
}