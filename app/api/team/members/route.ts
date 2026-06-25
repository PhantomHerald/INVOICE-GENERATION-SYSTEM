import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/auth/requirePermission';

export async function GET(request: Request) {
  const auth = await requirePermission('users.view');
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q')?.trim().toLowerCase() ?? '';
  const status = searchParams.get('status');

  const members = await prisma.workspaceMember.findMany({
    where: {
      workspaceId: auth.ctx.workspaceId,
      ...(status ? { status: status as 'ACTIVE' | 'INVITED' | 'SUSPENDED' | 'DEACTIVATED' } : {}),
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          department: true,
          position: true,
          createdAt: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  const userIds = members.map((m) => m.userId);
  const userRoles = await prisma.userRole.findMany({
    where: { workspaceId: auth.ctx.workspaceId, userId: { in: userIds } },
    include: { role: { select: { id: true, name: true, slug: true } } },
  });

  const rolesByUser = new Map<string, { id: string; name: string; slug: string }[]>();
  for (const ur of userRoles) {
    const list = rolesByUser.get(ur.userId) ?? [];
    list.push(ur.role);
    rolesByUser.set(ur.userId, list);
  }

  let rows = members.map((m) => ({
    id: m.id,
    userId: m.userId,
    email: m.user.email,
    firstName: m.user.firstName,
    lastName: m.user.lastName,
    phone: m.user.phone,
    department: m.department ?? m.user.department,
    position: m.position ?? m.user.position,
    status: m.status,
    roles: rolesByUser.get(m.userId) ?? [],
    joinedAt: m.createdAt.toISOString(),
  }));

  if (q) {
    rows = rows.filter(
      (r) =>
        r.email.toLowerCase().includes(q) ||
        r.firstName.toLowerCase().includes(q) ||
        r.lastName.toLowerCase().includes(q) ||
        (r.department ?? '').toLowerCase().includes(q),
    );
  }

  const pendingInvites = await prisma.teamInvite.count({
    where: { workspaceId: auth.ctx.workspaceId, status: 'PENDING' },
  });

  return NextResponse.json({
    members: rows,
    stats: {
      total: rows.length,
      active: rows.filter((r) => r.status === 'ACTIVE').length,
      pendingInvites,
    },
  });
}
