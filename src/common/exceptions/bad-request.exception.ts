import { HttpException } from './http.exception';

/**
 * Exception thrown for invalid client requests
 * HTTP Status: 400
 */
export class BadRequestException extends HttpException {
  constructor(message: string, details?: any) {
    super(400, message, details, 'BAD_REQUEST');
  }
}