import type { PrismaClient } from '@prisma/client';
import { PERMISSION_CATALOG, ALL_PERMISSION_IDS } from '@/lib/rbac/permissionCatalog';
import { SYSTEM_ROLE_TEMPLATES, permissionsForTemplate } from '@/lib/rbac/defaultRoles';
import { isCatalogSeeded, markCatalogSeeded } from '@/lib/rbac/bootstrapCache';

type Tx = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
>;

export async function seedPermissionCatalog(client: Tx | PrismaClient) {
  if (isCatalogSeeded()) return;

  const count = await client.permission.count();
  if (count >= PERMISSION_CATALOG.length) {
    markCatalogSeeded();
    return;
  }

  for (const p of PERMISSION_CATALOG) {
    await client.permission.upsert({
      where: { id: p.id },
      create: {
        id: p.id,
        module: p.module,
        name: p.name,
        description: p.description,
        sortOrder: p.sortOrder,
      },
      update: {
        module: p.module,
        name: p.name,
        description: p.description,
        sortOrder: p.sortOrder,
      },
    });
  }
  markCatalogSeeded();
}

/** Keep the owner role synced with every permission in the catalog. */
export async function ensureOwnerRoleHasAllPermissions(
  client: Tx | PrismaClient,
  workspaceId: string,
) {
  const ownerRole = await client.role.findFirst({
    where: { workspaceId, slug: 'owner' },
    include: { _count: { select: { permissions: true } } },
  });
  if (!ownerRole) return;

  if (ownerRole._count.permissions >= ALL_PERMISSION_IDS.length) return;

  await seedPermissionCatalog(client);

  const existing = await client.rolePermission.findMany({
    where: { roleId: ownerRole.id },
    select: { permissionId: true },
  });
  const have = new Set(existing.map((e) => e.permissionId));
  const missing = ALL_PERMISSION_IDS.filter((id) => !have.has(id));
  if (missing.length > 0) {
    await client.rolePermission.createMany({
      data: missing.map((permissionId) => ({ roleId: ownerRole.id, permissionId })),
      skipDuplicates: true,
    });
  }
}

/** Ensure every system role template exists with its default permissions. */
export async function ensureSystemRolesExist(
  client: Tx | PrismaClient,
  workspaceId: string,
) {
  const existingCount = await client.role.count({ where: { workspaceId } });
  if (existingCount >= SYSTEM_ROLE_TEMPLATES.length) {
    return;
  }

  await seedPermissionCatalog(client);

  for (const template of SYSTEM_ROLE_TEMPLATES) {
    let role = await client.role.findFirst({
      where: { workspaceId, slug: template.slug },
    });

    if (!role) {
      role = await client.role.create({
        data: {
          workspaceId,
          name: template.name,
          slug: template.slug,
          description: template.description,
          isSystem: true,
        },
      });
    }

    if (template.slug === 'owner') {
      await ensureOwnerRoleHasAllPermissions(client, workspaceId);
      continue;
    }

    const permissionIds = permissionsForTemplate(template);
    const existing = await client.rolePermission.findMany({
      where: { roleId: role.id },
      select: { permissionId: true },
    });
    const have = new Set(existing.map((e) => e.permissionId));
    const missing = permissionIds.filter((id) => !have.has(id));
    if (missing.length > 0) {
      await client.rolePermission.createMany({
        data: missing.map((permissionId) => ({ roleId: role.id, permissionId })),
        skipDuplicates: true,
      });
    }
  }
}

async function syncAllOwnerMemberships(client: Tx | PrismaClient, workspaceId: string) {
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

/** Creates default system roles + assigns Owner role to the founding user. */
export async function bootstrapOrganizationRbac(
  client: Tx | PrismaClient,
  workspaceId: string,
  ownerUserId: string,
) {
  await seedPermissionCatalog(client);

  const existingRoles = await client.role.count({ where: { workspaceId } });
  if (existingRoles > 0) {
    await ensureSystemRolesExist(client, workspaceId);
    await syncAllOwnerMemberships(client, workspaceId);
    const ownerRole = await client.role.findFirst({
      where: { workspaceId, slug: 'owner' },
    });
    if (ownerRole) {
      const hasOwnerAssignment = await client.userRole.findFirst({
        where: { workspaceId, userId: ownerUserId, roleId: ownerRole.id },
      });
      if (!hasOwnerAssignment) {
        await client.userRole.create({
          data: { workspaceId, userId: ownerUserId, roleId: ownerRole.id, assignedBy: ownerUserId },
        });
      }
    }
    return;
  }

  let ownerRoleId: string | null = null;

  for (const template of SYSTEM_ROLE_TEMPLATES) {
    const role = await client.role.create({
      data: {
        workspaceId,
        name: template.name,
        slug: template.slug,
        description: template.description,
        isSystem: true,
      },
    });

    const permissionIds = permissionsForTemplate(template);
    if (permissionIds.length > 0) {
      await client.rolePermission.createMany({
        data: permissionIds.map((permissionId) => ({ roleId: role.id, permissionId })),
        skipDuplicates: true,
      });
    }

    if (template.slug === 'owner') {
      ownerRoleId = role.id;
    }
  }

  if (ownerRoleId) {
    await client.userRole.create({
      data: {
        workspaceId,
        userId: ownerUserId,
        roleId: ownerRoleId,
        assignedBy: ownerUserId,
      },
    });
  }
}
