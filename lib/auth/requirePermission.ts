import { NextResponse } from 'next/server';
import { hasAllPermissions, hasAnyPermission, hasPermission } from '@/lib/rbac/engine';
import { getAuthorizedContext, getRequestMeta, type AuthorizedContext } from '@/lib/auth/getAuthorizedContext';
import { getCurrentContext } from '@/lib/auth/getCurrentUser';
import { buildLegacyAdminContext, isLegacyAdminRole } from '@/lib/auth/legacyAuthContext';
import { prisma } from '@/lib/prisma';

export type AuthResult =
  | { ok: true; ctx: AuthorizedContext }
  | { ok: false; response: NextResponse };

export async function requireAuthContext(): Promise<AuthResult> {
  try {
    const ctx = await getAuthorizedContext();
    if (ctx) return { ok: true, ctx };
  } catch (error) {
    console.error('[requireAuthContext] getAuthorizedContext failed:', error);
  }

  const base = await getCurrentContext();
  if (!base?.workspace) {
    return { ok: false, response: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }) };
  }

  const membership = await prisma.workspaceMember.findFirst({
    where: { userId: base.user.id, workspaceId: base.workspace.id },
    select: { role: true },
  });

  if (!isLegacyAdminRole(membership?.role)) {
    return { ok: false, response: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }) };
  }

  return {
    ok: true,
    ctx: buildLegacyAdminContext(base.user, base.workspace, membership!.role),
  };
}

export async function requirePermission(permission: string): Promise<AuthResult> {
  const auth = await requireAuthContext();
  if (!auth.ok) return auth;
  if (!auth.ctx.isFullAccessAdmin && !hasPermission(auth.ctx.permissions, permission)) {
    return {
      ok: false,
      response: NextResponse.json({ message: 'Forbidden', permission }, { status: 403 }),
    };
  }
  return auth;
}

export async function requireAnyPermission(permissions: string[]): Promise<AuthResult> {
  const auth = await requireAuthContext();
  if (!auth.ok) return auth;
  if (!auth.ctx.isFullAccessAdmin && !hasAnyPermission(auth.ctx.permissions, permissions)) {
    return {
      ok: false,
      response: NextResponse.json({ message: 'Forbidden', permissions }, { status: 403 }),
    };
  }
  return auth;
}

export async function requireAllPermissions(permissions: string[]): Promise<AuthResult> {
  const auth = await requireAuthContext();
  if (!auth.ok) return auth;
  if (!auth.ctx.isFullAccessAdmin && !hasAllPermissions(auth.ctx.permissions, permissions)) {
    return {
      ok: false,
      response: NextResponse.json({ message: 'Forbidden', permissions }, { status: 403 }),
    };
  }
  return auth;
}

type AuditInput = {
  ctx: AuthorizedContext;
  action: string;
  resource: string;
  resourceId?: string;
  oldValue?: unknown;
  newValue?: unknown;
  request?: Request;
};

export async function writeAuditLog(input: AuditInput) {
  const meta = input.request ? await getRequestMeta() : await getRequestMeta();
  await prisma.auditLog.create({
    data: {
      workspaceId: input.ctx.workspaceId,
      userId: input.ctx.user.id,
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId ?? null,
      oldValue: input.oldValue ?? undefined,
      newValue: input.newValue ?? undefined,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    },
  });
}
