import { NextResponse } from 'next/server';
import { getCurrentContext } from '@/lib/auth/getCurrentUser';
import { scopeFromContext } from '@/lib/auth/tenantScope';
import { SERVICE_CATEGORIES } from '@/lib/serviceCategories';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

function optionalString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function POST(request: Request) {
  try {
    const ctx = await getCurrentContext();
    if (!ctx) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    const scope = scopeFromContext(ctx);

    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      category?: unknown;
      description?: unknown;
      price?: unknown;
      pricingType?: unknown;
    } | null;

    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    if (!name) {
      return NextResponse.json({ message: 'Service name is required' }, { status: 400 });
    }

    const category = typeof body?.category === 'string' ? body.category.trim() : '';
    if (!category) {
      return NextResponse.json({ message: 'Category is required' }, { status: 400 });
    }
    if (!SERVICE_CATEGORIES.includes(category as (typeof SERVICE_CATEGORIES)[number])) {
      return NextResponse.json({ message: 'Please select a valid category' }, { status: 400 });
    }

    const priceRaw = body?.price;
    const price =
      typeof priceRaw === 'number'
        ? priceRaw
        : typeof priceRaw === 'string'
          ? parseFloat(priceRaw)
          : NaN;
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json({ message: 'Please enter a valid price' }, { status: 400 });
    }

    const pricingType = body?.pricingType === 'hourly' ? 'hourly' : 'fixed';
    const isHourly = pricingType === 'hourly';

    const service = await prisma.service.create({
      data: {
        name,
        category,
        description: optionalString(body?.description),
        price,
        isHourly,
        workspaceId: scope.workspaceId,
      },
      select: {
        id: true,
        name: true,
        category: true,
        price: true,
        isHourly: true,
      },
    });

    return NextResponse.json(service, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: 'Failed to create service' }, { status: 500 });
  }
}
