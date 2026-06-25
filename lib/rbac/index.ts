/** Organization = Workspace in this codebase (multi-tenant boundary). */
export type OrganizationId = string;

export {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  hasRole,
  hasAnyRole,
  NAV_PERMISSION_MAP,
  canAccessRoute,
} from '@/lib/rbac/engine';

export { PERMISSION_CATALOG, permissionsByModule, ALL_PERMISSION_IDS } from '@/lib/rbac/permissionCatalog';
export { qualifiesForFullAccess, effectivePermissions, hasEffectivePermission } from '@/lib/rbac/adminAccess';
export { bootstrapOrganizationRbac, seedPermissionCatalog } from '@/lib/rbac/bootstrap';
export { loadUserAuthorization } from '@/lib/rbac/loadPermissions';
