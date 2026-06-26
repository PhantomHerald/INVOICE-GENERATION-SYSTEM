import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission, writeAuditLog } from '@/lib/auth/requirePermission';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  const auth = await requirePermission('roles.view');
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const role = await prisma.role.findFirst({
    where: { id, workspaceId: auth.ctx.workspaceId },
    include: {
      permissions: { include: { permission: true } },
      _count: { select: { userRoles: true } },
    },
  });

  if (!role) {
    return NextResponse.json({ message: 'Role not found' }, { status: 404 });
  }

  return NextResponse.json({
    role: {
      id: role.id,
      name: role.name,
      slug: role.slug,
      description: role.description,
      icon: role.icon,
      isSystem: role.isSystem,
      userCount: role._count.userRoles,
      permissionIds: role.permissions.map((p) => p.permissionId),
      permissions: role.permissions.map((p) => p.permission),
    },
  });
}

export async function PATCH(request: Request, { params }: Ctx) {
  const auth = await requirePermission('roles.edit');
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const role = await prisma.role.findFirst({
    where: { id, workspaceId: auth.ctx.workspaceId },
    include: { permissions: true },
  });
  if (!role) {
    return NextResponse.json({ message: 'Role not found' }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const name = body?.name !== undefined ? String(body.name).trim() : undefined;
  const description =
    body?.description !== undefined ? String(body.description).trim() || null : undefined;
  const icon = body?.icon !== undefined ? String(body.icon).trim() || null : undefined;
  const permissionIds = Array.isArray(body?.permissionIds)
    ? body.permissionIds.map(String)
    : null;

  if (permissionIds && !auth.ctx.isFullAccessAdmin && !auth.ctx.permissions.includes('permissions.assign')) {
    return NextResponse.json({ message: 'Forbidden', permission: 'permissions.assign' }, { status: 403 });
  }

  const oldValue = {
    name: role.name,
    description: role.description,
    permissionIds: role.permissions.map((p) => p.permissionId),
  };

  await prisma.$transaction(async (tx) => {
    await tx.role.update({
      where: { id: role.id },
      data: {
        ...(name ? { name } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(icon !== undefined ? { icon } : {}),
      },
    });
    if (permissionIds) {
      await tx.rolePermission.deleteMany({ where: { roleId: role.id } });
      if (permissionIds.length > 0) {
        await tx.rolePermission.createMany({
          data: permissionIds.map((permissionId: string) => ({ roleId: role.id, permissionId })),
          skipDuplicates: true,
        });
      }
    }
  });

  await writeAuditLog({
    ctx: auth.ctx,
    action: 'role.updated',
    resource: 'role',
    resourceId: role.id,
    oldValue,
    newValue: { name: name ?? role.name, description, permissionIds },
    request,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: Ctx) {
  const auth = await requirePermission('roles.delete');
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const role = await prisma.role.findFirst({
    where: { id, workspaceId: auth.ctx.workspaceId },
  });
  if (!role) {
    return NextResponse.json({ message: 'Role not found' }, { status: 404 });
  }
  if (role.isSystem) {
    return NextResponse.json({ message: 'System roles cannot be deleted' }, { status: 400 });
  }

  const assigned = await prisma.userRole.count({ where: { roleId: role.id } });
  if (assigned > 0) {
    return NextResponse.json(
      { message: 'Reassign users before deleting this role' },
      { status: 400 },
    );
  }

  await prisma.role.delete({ where: { id: role.id } });

  await writeAuditLog({
    ctx: auth.ctx,
    action: 'role.deleted',
    resource: 'role',
    resourceId: role.id,
    oldValue: { name: role.name, slug: role.slug },
    request,
  });

  return NextResponse.json({ ok: true });
}
