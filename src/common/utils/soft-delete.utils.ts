/**
 * Shared utilities for the 3-tier visibility model:
 *   Active:   isActive=true,  deletedAt=null
 *   Inactive: isActive=false, deletedAt=null
 *   Deleted:  isActive=false, deletedAt=timestamp
 */

/**
 * Builds a WHERE clause fragment for soft-delete filtering.
 * Default: exclude deleted, include inactive.
 */
export function buildVisibilityFilter(options?: {
  includeInactive?: boolean;
  includeDeleted?: boolean;
}): Record<string, any> {
  const { includeInactive = true, includeDeleted = false } = options ?? {};
  const where: Record<string, any> = {};

  if (!includeDeleted) {
    where.deletedAt = null;
  }

  if (!includeInactive) {
    where.isActive = true;
  }

  return where;
}

/** Standard deactivate: sets isActive=false, leaves deletedAt null */
export function buildDeactivateData() {
  return { isActive: false } as const;
}

/** Standard soft-delete: sets deletedAt + isActive=false */
export function buildSoftDeleteData() {
  return { deletedAt: new Date(), isActive: false } as const;
}

/** Standard activate: sets isActive=true */
export function buildActivateData() {
  return { isActive: true } as const;
}
