import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodTypeAny } from 'zod';
import { ValidationException } from '../exceptions';
import { formatZodErrors } from '../utils';

/**
 * Middleware factory for validating request body
 * @param schema Zod schema to validate against
 * @returns Express middleware function
 */
export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedData = schema.parse(req.body);
      req.body = validatedData;
      next();
    } catch (error: any) {
      if (error.name === 'ZodError') {
        const fieldErrors = formatZodErrors(error);
        throw new ValidationException('Request body validation failed', fieldErrors);
      }
      throw error;
    }
  };
}

/**
 * Middleware factory for validating query parameters
 * @param schema Zod schema to validate against
 * @returns Express middleware function
 */
export function validateQuery<T extends ZodTypeAny>(schema: T) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedData = schema.parse(req.query);
      req.query = validatedData as any;
      next();
    } catch (error: any) {
      if (error.name === 'ZodError') {
        const fieldErrors = formatZodErrors(error);
        throw new ValidationException('Query parameters validation failed', fieldErrors);
      }
      throw error;
    }
  };
}

/**
 * Middleware factory for validating route parameters
 * @param schema Zod schema to validate against
 * @returns Express middleware function
 */
export function validateParams<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedData = schema.parse(req.params);
      req.params = validatedData as any;
      next();
    } catch (error: any) {
      if (error.name === 'ZodError') {
        const fieldErrors = formatZodErrors(error);
        throw new ValidationException('Route parameters validation failed', fieldErrors);
      }
      throw error;
    }
  };
}

/**
 * Middleware for validating all request parts (params, query, body)
 * @param schemas Object containing schemas for different request parts
 * @returns Express middleware function
 */
export function validateRequest(schemas: {
  params?: ZodSchema;
  query?: ZodSchema;
  body?: ZodSchema;
}) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      
      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as any;
      }
      
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      
      next();
    } catch (error: any) {
      if (error.name === 'ZodError') {
        const fieldErrors = formatZodErrors(error);
        throw new ValidationException('Request validation failed', fieldErrors);
      }
      throw error;
    }
  };
}