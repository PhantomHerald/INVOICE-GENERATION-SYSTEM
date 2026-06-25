import { NextResponse } from 'next/server';
import { getAuthorizedContext } from '@/lib/auth/getAuthorizedContext';
import { getCurrentContext } from '@/lib/auth/getCurrentUser';
import { getUserExtras } from '@/lib/account/mockStore';
import { ALL_PERMISSION_IDS } from '@/lib/rbac/permissionCatalog';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const ctx = await getCurrentContext();
    if (!ctx) {
      return NextResponse.json({ authenticated: false });
    }

    const extras = getUserExtras(ctx.user.id);

    const membership = await prisma.workspaceMember.findFirst({
      where: {
        userId: ctx.user.id,
        ...(ctx.workspace?.id ? { workspaceId: ctx.workspace.id } : {}),
      },
      select: { role: true },
    });

    const isLegacyAdmin = membership?.role === 'OWNER' || membership?.role === 'ADMIN';

    let permissions: string[] = isLegacyAdmin ? [...ALL_PERMISSION_IDS] : [];
    let roles: { id: string; slug: string; name: string }[] = isLegacyAdmin
      ? [{ id: 'legacy-admin', slug: 'owner', name: 'Owner' }]
      : [];
    let isFullAccessAdmin = isLegacyAdmin;
    let organization: { id: string; name: string } | null = ctx.workspace
      ? { id: ctx.workspace.id, name: ctx.workspace.name }
      : null;

    try {
      const auth = await getAuthorizedContext();
      if (auth) {
        permissions = auth.permissions;
        roles = auth.roles;
        isFullAccessAdmin = auth.isFullAccessAdmin;
        organization = { id: auth.workspace.id, name: auth.workspace.name };
      }
    } catch (error) {
      console.error('[auth/me] RBAC load failed — using membership fallback:', error);
    }

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          email: ctx.user.email,
          firstName: ctx.user.firstName,
          lastName: ctx.user.lastName,
          profileImageUrl: extras.profileImageUrl,
          department: ctx.user.department,
          position: ctx.user.position,
        },
        organization,
        membershipRole: membership?.role ?? null,
        isFullAccessAdmin,
        permissions,
        roles,
      },
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
  } catch (error) {
    console.error('[auth/me] failed:', error);
    return NextResponse.json(
      { authenticated: false, error: 'auth_unavailable' },
      { status: 503, headers: { 'Cache-Control': 'private, no-store' } },
    );
  }
}
