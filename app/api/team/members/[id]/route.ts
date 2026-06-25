import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission, writeAuditLog } from '@/lib/auth/requirePermission';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const auth = await requirePermission('users.edit');
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const member = await prisma.workspaceMember.findFirst({
    where: { id, workspaceId: auth.ctx.workspaceId },
    include: { user: true },
  });
  if (!member) {
    return NextResponse.json({ message: 'Member not found' }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const firstName = body?.firstName !== undefined ? String(body.firstName).trim() : undefined;
  const lastName = body?.lastName !== undefined ? String(body.lastName).trim() : undefined;
  const phone = body?.phone !== undefined ? String(body.phone).trim() || null : undefined;
  const department = body?.department !== undefined ? String(body.department).trim() || null : undefined;
  const position = body?.position !== undefined ? String(body.position).trim() || null : undefined;
  const status = body?.status as 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED' | undefined;
  const roleIds = Array.isArray(body?.roleIds) ? body.roleIds.map(String) : null;

  if (status && ['SUSPENDED', 'DEACTIVATED'].includes(status) && !auth.ctx.permissions.includes('users.disable')) {
    return NextResponse.json({ message: 'Forbidden', permission: 'users.disable' }, { status: 403 });
  }

  if (roleIds) {
    const assignAuth = await requirePermission('users.assign_roles');
    if (!assignAuth.ok) return assignAuth.response;

    const roles = await prisma.role.findMany({
      where: { workspaceId: auth.ctx.workspaceId, id: { in: roleIds } },
    });
    if (roles.length !== roleIds.length) {
      return NextResponse.json({ message: 'Invalid role selection' }, { status: 400 });
    }
  }

  const oldValue = {
    firstName: member.user.firstName,
    lastName: member.user.lastName,
    status: member.status,
    department: member.department,
    position: member.position,
  };

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: member.userId },
      data: {
        ...(firstName !== undefined ? { firstName } : {}),
        ...(lastName !== undefined ? { lastName } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(department !== undefined ? { department } : {}),
        ...(position !== undefined ? { position } : {}),
        ...(firstName !== undefined || lastName !== undefined
          ? { name: `${firstName ?? member.user.firstName} ${lastName ?? member.user.lastName}`.trim() }
          : {}),
      },
    });
    await tx.workspaceMember.update({
      where: { id: member.id },
      data: {
        ...(department !== undefined ? { department } : {}),
        ...(position !== undefined ? { position } : {}),
        ...(status ? { status } : {}),
      },
    });
    if (roleIds) {
      await tx.userRole.deleteMany({
        where: { userId: member.userId, workspaceId: auth.ctx.workspaceId },
      });
      if (roleIds.length > 0) {
        await tx.userRole.createMany({
          data: roleIds.map((roleId: string) => ({
            userId: member.userId,
            workspaceId: auth.ctx.workspaceId,
            roleId,
            assignedBy: auth.ctx.user.id,
          })),
        });
      }
    }
  });

  await writeAuditLog({
    ctx: auth.ctx,
    action: 'user.updated',
    resource: 'user',
    resourceId: member.userId,
    oldValue,
    newValue: body,
    request,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: Ctx) {
  const auth = await requirePermission('users.delete');
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const member = await prisma.workspaceMember.findFirst({
    where: { id, workspaceId: auth.ctx.workspaceId },
  });
  if (!member) {
    return NextResponse.json({ message: 'Member not found' }, { status: 404 });
  }
  if (member.userId === auth.ctx.user.id) {
    return NextResponse.json({ message: 'You cannot remove yourself' }, { status: 400 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.userRole.deleteMany({
      where: { userId: member.userId, workspaceId: auth.ctx.workspaceId },
    });
    await tx.workspaceMember.delete({ where: { id: member.id } });
  });

  await writeAuditLog({
    ctx: auth.ctx,
    action: 'user.removed',
    resource: 'user',
    resourceId: member.userId,
    request,
  });

  return NextResponse.json({ ok: true });
}
