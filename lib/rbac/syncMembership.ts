import type { MembershipRole, PrismaClient } from '@prisma/client';
import { bootstrapOrganizationRbac } from '@/lib/rbac/bootstrap';

type Tx = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
>;

const MEMBERSHIP_ROLE_SLUG: Record<MembershipRole, string> = {
  OWNER: 'owner',
  ADMIN: 'manager',
  STAFF: 'viewer',
};

/** Map legacy WorkspaceMember.role → RBAC UserRole for existing organizations. */
export async function syncMembershipRbac(
  client: Tx | PrismaClient,
  userId: string,
  workspaceId: string,
) {
  await bootstrapOrganizationRbac(client, workspaceId, userId);

  const membership = await client.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId, workspaceId } },
  });
  if (!membership) return;

  const slug = MEMBERSHIP_ROLE_SLUG[membership.role];
  const role = await client.role.findFirst({
    where: { workspaceId, slug },
  });
  if (!role) return;

  const existing = await client.userRole.findFirst({
    where: { userId, workspaceId, roleId: role.id },
  });
  if (!existing) {
    await client.userRole.create({
      data: {
        userId,
        workspaceId,
        roleId: role.id,
        assignedBy: userId,
      },
    });
  }

  // Owners must always have the owner role even if they were STAFF in a bad state
  if (membership.role === 'OWNER') {
    const ownerRole = await client.role.findFirst({
      where: { workspaceId, slug: 'owner' },
    });
    if (ownerRole && role.id !== ownerRole.id) {
      const hasOwner = await client.userRole.findFirst({
        where: { userId, workspaceId, roleId: ownerRole.id },
      });
      if (!hasOwner) {
        await client.userRole.create({
          data: { userId, workspaceId, roleId: ownerRole.id, assignedBy: userId },
        });
      }
    }
  }
}

/** Ensure every OWNER membership in the workspace has the owner RBAC role. */
export async function syncAllOwnerMemberships(
  client: Tx | PrismaClient,
  workspaceId: string,
) {
  const ownerRole = await client.role.findFirst({
    where: { workspaceId, slug: 'owner' },
  });
  if (!ownerRole) return;

  const owners = await client.workspaceMember.findMany({
    where: { workspaceId, role: 'OWNER' },
    select: { userId: true },
  });

  for (const { userId } of owners) {
    const has = await client.userRole.findFirst({
      where: { userId, workspaceId, roleId: ownerRole.id },
    });
    if (!has) {
      await client.userRole.create({
        data: { userId, workspaceId, roleId: ownerRole.id, assignedBy: userId },
      });
    }
  }
}
