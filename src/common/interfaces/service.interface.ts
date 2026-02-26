import { PaginatedResult, PaginationParams } from "./pagination.interface";

/**
 * Options that can be passed to service methods for additional context
 * (e.g., organization scoping, includes, etc.)
 */
export interface ServiceMethodOptions {
  organizationId?: string;
  include?: string[];
  [key: string]: unknown;
}

/**
 * Base service interface defining standard CRUD operations
 * Generic type T represents the entity type
 */
export interface IService<T> {
  /**
   * Find multiple resources with pagination
   * @param params Pagination and filter parameters
   * @returns Paginated result with data and metadata
   */
  findMany(params: PaginationParams): Promise<PaginatedResult<T>>;

  /**
   * Find a single resource by ID
   * @param id Resource identifier
   * @param options Optional method options (e.g., organizationId)
   * @returns The resource or throws NotFoundException
   */
  findById(id: string, options?: ServiceMethodOptions): Promise<T>;

  /**
   * Create a new resource
   * @param data Resource data to create
   * @returns The created resource
   */
  create(data: unknown): Promise<T>;

  /**
   * Update an existing resource
   * @param id Resource identifier
   * @param data Partial data to update
   * @param options Optional method options
   * @returns The updated resource
   */
  update(id: string, data?: unknown, options?: ServiceMethodOptions): Promise<T>;

  /**
   * Delete a resource
   * @param id Resource identifier
   * @param options Optional method options
   * @returns void or throws NotFoundException
   */
  delete(id: string, options?: ServiceMethodOptions): Promise<T | void>;
}
