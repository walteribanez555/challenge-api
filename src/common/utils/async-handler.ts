import { NextFunction, Request, RequestHandler, Response } from "express";

/**
 * Type for async route handler functions, now generic
 */
type AsyncRouteHandler<T extends Request = Request> = (req: T, res: Response, next: NextFunction) => Promise<any>;

/**
 * Wraps async route handlers to catch errors and pass them to Express error handling middleware.
 * @param fn Async route handler function that can accept a custom request type (e.g., AuthenticatedRequest)
 * @returns A standard Express RequestHandler that is compatible with the router.
 */
export function asyncHandler<T extends Request>(fn: AsyncRouteHandler<T>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req as T, res, next)).catch(next);
  };
}
