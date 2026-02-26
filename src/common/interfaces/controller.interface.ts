import { Request, Response } from 'express';

/**
 * Base controller interface defining standard CRUD operations
 * All controller methods should be async and return void (response is sent within method)
 */
export interface IController {
  /**
   * List resources with pagination and filtering
   */
  list(req: Request, res: Response): Promise<void>;

  /**
   * Get a single resource by ID
   */
  getById(req: Request, res: Response): Promise<void>;

  /**
   * Create a new resource
   */
  create(req: Request, res: Response): Promise<void>;

  /**
   * Update an existing resource
   */
  update(req: Request, res: Response): Promise<void>;

  /**
   * Delete a resource
   */
  delete(req: Request, res: Response): Promise<void>;
}