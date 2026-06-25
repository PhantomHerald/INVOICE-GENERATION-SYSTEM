import { headers } from 'next/headers';
import type { User, Workspace } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getCurrentContext } from '@/lib/auth/getCurrentUser';
import { bootstrapOrganizationRbac } from '@/lib/rbac/bootstrap';
import { loadUserAuthorization } from '@/lib/rbac/loadPermissions';
import { syncMembershipRbac } from '@/lib/rbac/syncMembership';
import { qualifiesForFullAccess } from '@/lib/rbac/adminAccess';
import { ALL_PERMISSION_IDS } from '@/lib/rbac/permissionCatalog';
import { isLegacyAdminRole } from '@/lib/auth/legacyAuthContext';
import type { RoleSummary } from '@/lib/rbac/engine';

export type AuthorizedContext = {
  user: User;
  workspace: Workspace;
  organizationId: string;
  workspaceId: string;
  permissions: string[];
  roles: RoleSummary[];
  membershipRole: string | null;
  isFullAccessAdmin: boolean;
};

export async function getAuthorizedContext(): Promise<AuthorizedContext | null> {
  const base = await getCurrentContext();
  if (!base?.workspace) return null;

  const workspaceId = base.workspace.id;

  try {
    await bootstrapOrganizationRbac(prisma, workspaceId, base.user.id);
    await syncMembershipRbac(prisma, base.user.id, workspaceId);
  } catch (error) {
    console.error('[getAuthorizedContext] RBAC bootstrap failed:', error);
  }

  let permissions: string[] = [];
  let roles: RoleSummary[] = [];
  let membershipRole: string | null = null;

  try {
    const loaded = await loadUserAuthorization(prisma, base.user.id, workspaceId);
    permissions = loaded.permissions;
    roles = loaded.roles;
    membershipRole = loaded.membershipRole;
  } catch (error) {
    console.error('[getAuthorizedContext] RBAC load failed:', error);
    const membership = await prisma.workspaceMember.findFirst({
      where: { userId: base.user.id, workspaceId },
      select: { role: true },
    });
    membershipRole = membership?.role ?? null;
    if (isLegacyAdminRole(membership?.role)) {
      permissions = [...ALL_PERMISSION_IDS];
      roles = [{ id: 'legacy-admin', slug: 'owner', name: 'Owner' }];
    }
  }

  const isFullAccessAdmin =
    qualifiesForFullAccess(
      membershipRole as 'OWNER' | 'ADMIN' | 'STAFF' | null,
      roles,
    ) || permissions.length >= ALL_PERMISSION_IDS.length;

  return {
    user: base.user,
    workspace: base.workspace,
    organizationId: workspaceId,
    workspaceId,
    permissions: isFullAccessAdmin ? [...ALL_PERMISSION_IDS] : permissions,
    roles,
    membershipRole,
    isFullAccessAdmin,
  };
}

export async function getRequestMeta() {
  const h = await headers();
  return {
    ipAddress: h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? h.get('x-real-ip') ?? null,
    userAgent: h.get('user-agent'),
  };
}

export { qualifiesForFullAccess };
