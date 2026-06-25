import type { PrismaClient } from '@prisma/client';
import type { RoleSummary } from '@/lib/rbac/engine';
import { effectivePermissions } from '@/lib/rbac/adminAccess';

type Tx = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
>;

export async function loadUserAuthorization(
  client: Tx | PrismaClient,
  userId: string,
  workspaceId: string,
): Promise<{ permissions: string[]; roles: RoleSummary[]; membershipRole: string | null }> {
  const [userRoles, membership] = await Promise.all([
    client.userRole.findMany({
      where: { userId, workspaceId },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    }),
    client.workspaceMember.findUnique({
      where: { userId_workspaceId: { userId, workspaceId } },
      select: { role: true },
    }),
  ]);

  const permissionSet = new Set<string>();
  const roles: RoleSummary[] = [];

  for (const ur of userRoles) {
    roles.push({ id: ur.role.id, slug: ur.role.slug, name: ur.role.name });
    for (const rp of ur.role.permissions) {
      permissionSet.add(rp.permission.id);
    }
  }

  const assigned = Array.from(permissionSet).sort();
  const permissions = effectivePermissions(membership?.role ?? null, roles, assigned);

  return {
    permissions,
    roles,
    membershipRole: membership?.role ?? null,
  };
}
