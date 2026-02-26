import { z, ZodError, ZodSchema } from 'zod';

/**
 * Parse and validate data against a Zod schema
 * @param schema Zod schema to validate against
 * @param data Data to validate
 * @returns Validated data
 * @throws ValidationException if validation fails
 */
export function validateData<T>(schema: ZodSchema<T>, data: unknown): T {
  return schema.parse(data);
}

/**
 * Safely parse data without throwing
 * @param schema Zod schema to validate against
 * @param data Data to validate
 * @returns Object with success flag and data or error
 */
export function safeValidateData<T>(schema: ZodSchema<T>, data: unknown) {
  return schema.safeParse(data);
}

/**
 * Format Zod errors into a more user-friendly structure
 * @param error ZodError instance
 * @returns Object mapping field names to error messages
 */
export function formatZodErrors(error: ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};

  error.errors.forEach((err) => {
    const path = err.path.join('.');
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(err.message);
  });

  return formatted;
}

/**
 * Create a validation error message from Zod errors
 * @param error ZodError instance
 * @returns Human-readable error message
 */
export function createValidationMessage(error: ZodError): string {
  const fieldCount = new Set(error.errors.map(e => e.path.join('.'))).size;
  return `Validation failed for ${fieldCount} field${fieldCount === 1 ? '' : 's'}`;
}

/**
 * Common validation schemas
 */
export const commonSchemas = {
  /**
   * UUID validation schema
   */
  uuid: z.string().uuid('Invalid UUID format'),

  /**
   * Positive integer validation schema
   */
  positiveInt: z.coerce.number().int().positive(),

  /**
   * Page number validation schema
   */
  pageNumber: z.coerce.number().int().positive().default(1),

  /**
   * Limit validation schema with max constraint
   */
  limit: z.coerce.number().int().positive().max(100).default(20),

  /**
   * Optional search string
   */
  searchString: z.string().trim().optional(),

  /**
   * Date string validation (ISO format)
   */
  dateString: z.string().datetime(),

  /**
   * Email validation
   */
  email: z.string().email(),

  /**
   * Non-empty string
   */
  nonEmptyString: z.string().trim().min(1, 'Cannot be empty'),
};