import type { MembershipRole } from '@prisma/client';
import { ALL_PERMISSION_IDS } from '@/lib/rbac/permissionCatalog';
import type { RoleSummary } from '@/lib/rbac/engine';

/** Legacy membership roles that receive every permission. */
export const FULL_ACCESS_MEMBERSHIP_ROLES: MembershipRole[] = ['OWNER', 'ADMIN'];

/** RBAC role slugs that receive every permission. */
export const FULL_ACCESS_ROLE_SLUGS = ['owner', 'manager'] as const;

export function qualifiesForFullAccess(
  membershipRole: MembershipRole | null | undefined,
  roles: RoleSummary[],
): boolean {
  if (membershipRole && FULL_ACCESS_MEMBERSHIP_ROLES.includes(membershipRole)) {
    return true;
  }
  return roles.some((r) => FULL_ACCESS_ROLE_SLUGS.includes(r.slug as (typeof FULL_ACCESS_ROLE_SLUGS)[number]));
}

/** Owners and admins always receive the complete permission catalog. */
export function effectivePermissions(
  membershipRole: MembershipRole | null | undefined,
  roles: RoleSummary[],
  assignedPermissions: string[],
): string[] {
  if (qualifiesForFullAccess(membershipRole, roles)) {
    return [...ALL_PERMISSION_IDS];
  }
  return assignedPermissions;
}

export function hasEffectivePermission(
  membershipRole: MembershipRole | null | undefined,
  roles: RoleSummary[],
  permissions: string[],
  permission: string,
): boolean {
  if (qualifiesForFullAccess(membershipRole, roles)) return true;
  return permissions.includes(permission);
}
