import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureSystemRolesExist } from '@/lib/rbac/bootstrap';
import { markWorkspaceBootstrapped } from '@/lib/rbac/bootstrapCache';
import { requirePermission } from '@/lib/auth/requirePermission';

/** Force-provision system roles and permissions for the current organization. */
export async function POST() {
  const auth = await requirePermission('roles.edit');
  if (!auth.ok) return auth.response;

  try {
    await ensureSystemRolesExist(prisma, auth.ctx.workspaceId);
    markWorkspaceBootstrapped(auth.ctx.workspaceId);
  } catch (error) {
    console.error('[api/roles/sync] failed:', error);
    return NextResponse.json(
      { message: 'Failed to provision roles. Check database connection and run prisma db push.' },
      { status: 503 },
    );
  }

  const count = await prisma.role.count({ where: { workspaceId: auth.ctx.workspaceId } });

  return NextResponse.json({ ok: true, totalRoles: count });
}
