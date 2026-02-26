
import { PaginatedResult, PaginationMeta, PaginationParams } from "../interfaces";

/**
 * Safety limits for 'all' results feature
 */
export const PAGINATION_ALL_RESULTS_SAFETY_LIMIT = 10000;
export const PAGINATION_ALLOW_ALL_RESULTS = true;
const DEFAULT_PAGE = 1;
const DEFAULT_ITEMS_PER_PAGE = 10;
const MAX_ITEMS_PER_PAGE = 100;

/**
 * Result for pagination calculation
 */
export interface PaginationCalculation {
  skip?: number;
  take?: number;
  isAllResults: boolean;
}

/**
 * Calculate pagination offset for database queries with 'all' support
 * @param page Page number (1-indexed)
 * @param limit Items per page
 * @param all Whether to return all results
 * @param totalCount Optional total count for safety validation
 * @returns Pagination calculation result
 */
export function calculatePagination(
  page: number,
  limit: number,
  all?: boolean,
  totalCount?: number
): PaginationCalculation {
  // Handle 'all' results request
  if (all) {
    // If we have total count, validate against safety limit
    if (totalCount !== undefined && totalCount > PAGINATION_ALL_RESULTS_SAFETY_LIMIT) {
      throw new Error(
        `Cannot return all results. Total count (${totalCount}) exceeds safety limit (${PAGINATION_ALL_RESULTS_SAFETY_LIMIT}). Use pagination instead.`
      );
    }

    return {
      isAllResults: true,
    };
  }

  // Standard pagination
  const skip = (page - 1) * limit;
  return {
    skip,
    take: limit,
    isAllResults: false,
  };
}

/**
 * Build pagination metadata with 'all' results support
 * @param total Total number of items
 * @param page Current page
 * @param limit Items per page
 * @param isAllResults Whether all results were returned
 * @returns Pagination metadata object
 */
export function buildPaginationMeta(total: number, page: number, limit: number, isAllResults = false): PaginationMeta {
  if (isAllResults) {
    return {
      total,
      page: 1,
      limit: total,
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
      isAllResults: true,
    };
  }

  const totalPages = Math.ceil(total / limit);

  return {
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrevious: page > 1,
    isAllResults: false,
  };
}

/**
 * Build paginated response object with 'all' results support
 * @param data Array of items
 * @param total Total count
 * @param params Pagination parameters
 * @returns Paginated result with data and metadata
 */
export function buildPaginatedResponse<T>(data: T[], total: number, params: PaginationParams): PaginatedResult<T> {
  const { page, limit, all } = params;
  const isAllResults = Boolean(all);

  if (isAllResults) {
    return {
      data,
      total,
      page: 1,
      limit: total,
      totalPages: 1,
      isAllResults: true,
    };
  }

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    isAllResults: false,
  };
}

/**
 * Validate and normalize pagination parameters with 'all' support
 * @param page Page number from request
 * @param limit Items per page from request
 * @param all Whether to return all results
 * @returns Validated pagination parameters
 */
export function validatePaginationParams(
  page?: number | string,
  limit?: number | string,
  all?: boolean
): { page: number; limit: number; all?: boolean } {
  // If 'all' is requested, validate it's allowed

  const validatedPage = Math.max(1, parseInt(String(page || DEFAULT_PAGE), 10) || DEFAULT_PAGE);
  const validatedLimit = Math.min(
    MAX_ITEMS_PER_PAGE,
    Math.max(1, parseInt(String(limit || DEFAULT_ITEMS_PER_PAGE), 10) || DEFAULT_ITEMS_PER_PAGE)
  );

  return {
    page: validatedPage,
    limit: validatedLimit,
    all,
  };
}
