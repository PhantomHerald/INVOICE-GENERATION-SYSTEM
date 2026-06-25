import { randomBytes } from 'crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission, writeAuditLog } from '@/lib/auth/requirePermission';

export async function GET() {
  const auth = await requirePermission('users.view');
  if (!auth.ok) return auth.response;

  const invites = await prisma.teamInvite.findMany({
    where: { workspaceId: auth.ctx.workspaceId, status: 'PENDING' },
    include: {
      inviteRoles: { include: { role: { select: { id: true, name: true } } } },
      invitedBy: { select: { firstName: true, lastName: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({
    invites: invites.map((inv) => ({
      id: inv.id,
      email: inv.email,
      firstName: inv.firstName,
      lastName: inv.lastName,
      phone: inv.phone,
      department: inv.department,
      position: inv.position,
      status: inv.status,
      expiresAt: inv.expiresAt.toISOString(),
      createdAt: inv.createdAt.toISOString(),
      roles: inv.inviteRoles.map((r) => r.role),
      invitedBy: `${inv.invitedBy.firstName} ${inv.invitedBy.lastName}`.trim(),
    })),
  });
}

export async function POST(request: Request) {
  const auth = await requirePermission('users.invite');
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? '').trim().toLowerCase();
  const firstName = String(body?.firstName ?? '').trim();
  const lastName = String(body?.lastName ?? '').trim();
  const phone = String(body?.phone ?? '').trim() || null;
  const department = String(body?.department ?? '').trim() || null;
  const position = String(body?.position ?? '').trim() || null;
  const roleIds = Array.isArray(body?.roleIds) ? body.roleIds.map(String) : [];

  if (!email || !firstName || !lastName) {
    return NextResponse.json({ message: 'Email, first name, and last name are required' }, { status: 400 });
  }
  if (roleIds.length === 0) {
    return NextResponse.json({ message: 'At least one role is required' }, { status: 400 });
  }

  const existingMember = await prisma.user.findFirst({
    where: { email },
    include: { memberships: { where: { workspaceId: auth.ctx.workspaceId } } },
  });
  if (existingMember?.memberships.length) {
    return NextResponse.json({ message: 'User is already a member of this organization' }, { status: 409 });
  }

  const roles = await prisma.role.findMany({
    where: { workspaceId: auth.ctx.workspaceId, id: { in: roleIds } },
  });
  if (roles.length !== roleIds.length) {
    return NextResponse.json({ message: 'Invalid role selection' }, { status: 400 });
  }

  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const invite = await prisma.teamInvite.create({
    data: {
      workspaceId: auth.ctx.workspaceId,
      email,
      firstName,
      lastName,
      phone,
      department,
      position,
      token,
      expiresAt,
      invitedById: auth.ctx.user.id,
      inviteRoles: { create: roleIds.map((roleId) => ({ roleId })) },
    },
  });

  await writeAuditLog({
    ctx: auth.ctx,
    action: 'user.invited',
    resource: 'team_invite',
    resourceId: invite.id,
    newValue: { email, roleIds },
    request,
  });

  return NextResponse.json(
    {
      invite: { id: invite.id, email, token },
      inviteUrl: `/signup?invite=${token}`,
    },
    { status: 201 },
  );
}
