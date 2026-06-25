import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/auth/requirePermission';

export async function GET(request: Request) {
  const auth = await requirePermission('audit.view');
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page') ?? 1));
  const limit = Math.min(100, Math.max(10, Number(searchParams.get('limit') ?? 25)));
  const q = searchParams.get('q')?.trim() ?? '';
  const action = searchParams.get('action')?.trim() ?? '';
  const skip = (page - 1) * limit;

  const where = {
    workspaceId: auth.ctx.workspaceId,
    ...(action ? { action: { contains: action, mode: 'insensitive' as const } } : {}),
    ...(q
      ? {
          OR: [
            { action: { contains: q, mode: 'insensitive' as const } },
            { resource: { contains: q, mode: 'insensitive' as const } },
            { resourceId: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [total, logs] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  return NextResponse.json({
    logs: logs.map((log) => ({
      id: log.id,
      action: log.action,
      resource: log.resource,
      resourceId: log.resourceId,
      oldValue: log.oldValue,
      newValue: log.newValue,
      ipAddress: log.ipAddress,
      createdAt: log.createdAt.toISOString(),
      user: log.user
        ? {
            name: `${log.user.firstName} ${log.user.lastName}`.trim(),
            email: log.user.email,
          }
        : null,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}
