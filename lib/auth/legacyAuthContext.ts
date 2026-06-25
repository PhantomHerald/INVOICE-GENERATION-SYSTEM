import type { User, Workspace, MembershipRole } from '@prisma/client';
import { ALL_PERMISSION_IDS } from '@/lib/rbac/permissionCatalog';
import type { AuthorizedContext } from '@/lib/auth/getAuthorizedContext';
import { qualifiesForFullAccess } from '@/lib/rbac/adminAccess';

export function buildLegacyAdminContext(
  user: User,
  workspace: Workspace,
  membershipRole: MembershipRole,
): AuthorizedContext {
  return {
    user,
    workspace,
    organizationId: workspace.id,
    workspaceId: workspace.id,
    permissions: [...ALL_PERMISSION_IDS],
    roles: [{ id: 'legacy-admin', slug: 'owner', name: 'Owner' }],
    membershipRole,
    isFullAccessAdmin: true,
  };
}

export function isLegacyAdminRole(role: MembershipRole | null | undefined): boolean {
  return qualifiesForFullAccess(role, []);
}
