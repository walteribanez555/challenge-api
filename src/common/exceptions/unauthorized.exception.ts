import { HttpException } from './http.exception';

/**
 * Exception thrown when authentication is required or has failed
 * HTTP Status: 401
 */
export class UnauthorizedException extends HttpException {
  constructor(message = 'Unauthorized access', details?: any) {
    super(401, message, details, 'UNAUTHORIZED');
  }
}