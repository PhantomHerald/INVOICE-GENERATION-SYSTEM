import { NextResponse } from 'next/server';
import { getCurrentContext } from '@/lib/auth/getCurrentUser';
import { isValidEmail } from '@/lib/auth/email';
import { clientTenantWhere, scopeFromContext } from '@/lib/auth/tenantScope';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

function optionalString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function GET() {
  try {
    const ctx = await getCurrentContext();
    if (!ctx) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    const scope = scopeFromContext(ctx);

    const clients = await prisma.client.findMany({
      where: clientTenantWhere(scope),
      select: {
        id: true,
        name: true,
        company: true,
        email: true,
        phone: true,
        address: true,
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(clients);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: 'Failed to load clients' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const ctx = await getCurrentContext();
    if (!ctx) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    const scope = scopeFromContext(ctx);

    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      company?: unknown;
      email?: unknown;
      phone?: unknown;
      address?: unknown;
    } | null;

    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    if (!name) {
      return NextResponse.json({ message: 'Client name is required' }, { status: 400 });
    }

    const email = optionalString(body?.email);
    if (email && !isValidEmail(email)) {
      return NextResponse.json({ message: 'Please enter a valid email address' }, { status: 400 });
    }

    const client = await prisma.client.create({
      data: {
        name,
        company: optionalString(body?.company),
        email,
        phone: optionalString(body?.phone),
        address: optionalString(body?.address),
        workspaceId: scope.workspaceId,
      },
      select: {
        id: true,
        name: true,
        company: true,
        email: true,
        phone: true,
      },
    });

    return NextResponse.json(client, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: 'Failed to create client' }, { status: 500 });
  }
}
