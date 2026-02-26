import { Response } from "express";

import { ErrorResponse, SuccessResponse } from "../interfaces";

/**
 * Abstract base controller providing common functionality
 * All controllers should extend this class
 */
export abstract class BaseController {
  /**
   * Send a successful response with standardized format
   * @param res Express response object
   * @param data Response data
   * @param statusCode HTTP status code (default: 200)
   * @param meta Optional metadata (e.g., pagination info)
   */
  protected handleSuccess<T>(res: Response, data: T, statusCode = 200, meta?: any): void {
    const response: SuccessResponse<T> = {
      success: true,
      data,
    };

    if (meta) {
      response.meta = meta;
    }

    res.status(statusCode).json(response);
  }

  /**
   * Send a successful response with a simple message
   * @param res Express response object
   * @param message Success message
   * @param statusCode HTTP status code (default: 200)
   */
  protected handleSuccessMessage(res: Response, message: string, statusCode = 200): void {
    this.handleSuccess(res, { message }, statusCode);
  }

  /**
   * Handle paginated responses with metadata and 'all' results support
   * @param res Express response object
   * @param data Array of items
   * @param total Total count of items
   * @param page Current page
   * @param limit Items per page
   * @param isAllResults Whether all results were returned
   */
  protected handlePaginatedSuccess<T>(
    res: Response, 
    data: T[], 
    total: number, 
    page: number, 
    limit: number,
    isAllResults = false
  ): void {
    const totalPages = isAllResults ? 1 : Math.ceil(total / limit);
    const hasNext = isAllResults ? false : page < totalPages;
    const hasPrevious = isAllResults ? false : page > 1;

    this.handleSuccess(res, data, 200, {
      total,
      page: isAllResults ? 1 : page,
      limit: isAllResults ? total : limit,
      totalPages,
      hasNext,
      hasPrevious,
      isAllResults
    });
  }

  /**
   * Handle paginated responses using the new pagination utilities
   * @param res Express response object
   * @param paginatedResult Result from service layer
   */
  protected handlePaginatedResult<T>(res: Response, paginatedResult: any): void {
    const { data, total, page, limit, isAllResults } = paginatedResult;
    
    this.handlePaginatedSuccess(
      res, 
      data, 
      total, 
      page, 
      limit, 
      isAllResults
    );
  }

  protected handleError(res: Response, error: any, action: string, statusCode = 500) {
    const requestLogger = (res.req as any).logger;
    requestLogger.error({
      controller: this.constructor.name,
      action,
      error: error.message,
    });
    const response: ErrorResponse = {
      success: false,
      error: {
        message: error.message,
        code: error.code,
        details: error.details,
      },
    };
    res.status(statusCode).json(response);
  }
}
