import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission, writeAuditLog } from '@/lib/auth/requirePermission';

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Ctx) {
  const auth = await requirePermission('roles.create');
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const source = await prisma.role.findFirst({
    where: { id, workspaceId: auth.ctx.workspaceId },
    include: { permissions: true },
  });
  if (!source) {
    return NextResponse.json({ message: 'Role not found' }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const name = String(body?.name ?? `${source.name} Copy`).trim();
  const slug = `${source.slug}-copy-${Date.now().toString(36)}`;

  const role = await prisma.role.create({
    data: {
      workspaceId: auth.ctx.workspaceId,
      name,
      slug,
      description: source.description,
      isSystem: false,
      permissions: {
        create: source.permissions.map((p) => ({ permissionId: p.permissionId })),
      },
    },
  });

  await writeAuditLog({
    ctx: auth.ctx,
    action: 'role.cloned',
    resource: 'role',
    resourceId: role.id,
    newValue: { fromRoleId: source.id, name },
    request,
  });

  return NextResponse.json({ role: { id: role.id, name: role.name, slug: role.slug } }, { status: 201 });
}
