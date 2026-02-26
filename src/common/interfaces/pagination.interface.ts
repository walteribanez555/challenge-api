/**
 * Common pagination parameters for list operations
 */
export interface PaginationParams {
  /**
   * Page number (1-indexed)
   */
  page: number;

  /**
   * Number of items per page
   */
  limit: number;

  /**
   * Return all results without pagination
   * Subject to safety limits and environment configuration
   */
  all?: boolean;

  /**
   * Optional search string for filtering
   */
  search?: string;

  /**
   * Optional organization ID for filtering
   */
  organizationId?: string;

  /**
   * Additional filter parameters
   */
  [key: string]: any;
}

/**
 * Paginated result structure
 */
export interface PaginatedResult<T> {
  /**
   * Array of data items
   */
  data: T[];

  /**
   * Total number of items (without pagination)
   */
  total: number;

  /**
   * Current page number
   */
  page: number;

  /**
   * Items per page (or total count when all=true)
   */
  limit: number;

  /**
   * Total number of pages
   */
  totalPages: number;

  /**
   * Indicates if all results were returned without pagination
   */
  isAllResults?: boolean;
}

/**
 * Pagination metadata for responses
 */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  isAllResults?: boolean;
}