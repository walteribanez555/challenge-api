import { HttpException } from './http.exception';

/**
 * Exception thrown when a requested resource is not found
 * HTTP Status: 404
 */
export class NotFoundException extends HttpException {
  constructor(resource: string, id?: string) {
    const message = id 
      ? `${resource} with ID ${id} not found` 
      : `${resource} not found`;
    
    super(404, message, { resource, id }, 'RESOURCE_NOT_FOUND');
  }
}