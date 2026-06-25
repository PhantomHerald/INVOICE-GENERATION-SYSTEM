import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureSystemRolesExist } from '@/lib/rbac/bootstrap';
import { requirePermission, writeAuditLog } from '@/lib/auth/requirePermission';

function slugify(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}

export async function GET() {
  const auth = await requirePermission('roles.view');
  if (!auth.ok) return auth.response;

  try {
    await ensureSystemRolesExist(prisma, auth.ctx.workspaceId);
  } catch (error) {
    console.error('[api/roles] ensureSystemRolesExist failed:', error);
  }

  const roles = await prisma.role.findMany({
    where: { workspaceId: auth.ctx.workspaceId },
    include: {
      _count: { select: { userRoles: true, permissions: true } },
    },
    orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
  });

  const activeUsers = await prisma.workspaceMember.count({
    where: { workspaceId: auth.ctx.workspaceId, status: 'ACTIVE' },
  });

  return NextResponse.json({
    roles: roles.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      isSystem: r.isSystem,
      userCount: r._count.userRoles,
      permissionCount: r._count.permissions,
      updatedAt: r.updatedAt.toISOString(),
    })),
    stats: {
      totalRoles: roles.length,
      activeUsers,
      systemRoles: roles.filter((r) => r.isSystem).length,
    },
  });
}

export async function POST(request: Request) {
  const auth = await requirePermission('roles.create');
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? '').trim();
  const description = String(body?.description ?? '').trim() || null;
  const permissionIds = Array.isArray(body?.permissionIds)
    ? body.permissionIds.map(String)
    : [];

  if (!name) {
    return NextResponse.json({ message: 'Role name is required' }, { status: 400 });
  }

  let slug = slugify(name);
  const existing = await prisma.role.findFirst({
    where: { workspaceId: auth.ctx.workspaceId, slug },
  });
  if (existing) slug = `${slug}-${Date.now().toString(36)}`;

  const role = await prisma.role.create({
    data: {
      workspaceId: auth.ctx.workspaceId,
      name,
      slug,
      description,
      isSystem: false,
      permissions: {
        create: permissionIds.map((permissionId) => ({ permissionId })),
      },
    },
    include: { permissions: true },
  });

  await writeAuditLog({
    ctx: auth.ctx,
    action: 'role.created',
    resource: 'role',
    resourceId: role.id,
    newValue: { name, permissionIds },
    request,
  });

  return NextResponse.json({ role: { id: role.id, name: role.name, slug: role.slug } }, { status: 201 });
}
