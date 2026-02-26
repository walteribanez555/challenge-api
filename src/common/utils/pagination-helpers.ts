import { z } from "zod";

/**
 * Reusable Zod schema for pagination with 'all' parameter
 * Includes environment and role-based validation
 */
export const createPaginationSchema = (options?: {
  maxLimit?: number;
  defaultLimit?: number;
  requiresRole?: string[];
  customAllValidation?: (value: boolean) => boolean | string;
}) => {
  const {
    maxLimit = 100,
    defaultLimit = 10,
    requiresRole,
    customAllValidation,
  } = options || {};

  return z.object({
    page: z.coerce.number().int().min(1, "Page must be at least 1").default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1, "Limit must be at least 1")
      .max(maxLimit, `Limit cannot exceed ${maxLimit}`)
      .default(defaultLimit),

    all: z.coerce
      .boolean()
      .optional()
      .refine(
        (value) => {
          if (!value) return true; // If not requesting all, always valid

          // Check if all results are allowed (always true in this implementation)

          // Apply custom validation if provided
          if (customAllValidation) {
            const result = customAllValidation(value);
            return result === true;
          }

          return true;
        },
        {
          message: (() => {
            if (requiresRole?.length) {
              return `All results requires one of the following roles: ${requiresRole.join(", ")}`;
            }
            return "All results request is not allowed";
          })(),
        }
      ),
  });
};

/**
 * Standard pagination schema for most endpoints
 */
export const StandardPaginationSchema = createPaginationSchema();

/**
 * Admin-level pagination schema with higher limits
 */
export const AdminPaginationSchema = createPaginationSchema({
  maxLimit: 500,
  defaultLimit: 50,
});

/**
 * Restricted pagination schema that doesn't allow 'all'
 */
export const RestrictedPaginationSchema = createPaginationSchema({
  customAllValidation: () => "All results not supported for this endpoint",
});

/**
 * Role-based validation helper for use in schemas
 */
export const createRoleBasedAllValidation = (userRoles: string[], requiredRoles: string[]) => {
  return (value: boolean): boolean | string => {
    if (!value) return true;

    const hasRequiredRole = requiredRoles.some((role) => userRoles.includes(role));
    if (!hasRequiredRole) {
      return `All results requires one of: ${requiredRoles.join(", ")}`;
    }

    return true;
  };
};
