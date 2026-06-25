import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { buildActivityLog } from '@/lib/account/server/getAccountData';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';
import type { ActivityLogItem } from '@/lib/account/types';

export async function GET(request: Request) {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') ?? undefined;
  const type = (searchParams.get('type') ?? 'all') as ActivityLogItem['type'] | 'all';
  const page = parseInt(searchParams.get('page') ?? '1', 10);
  const pageSize = parseInt(searchParams.get('pageSize') ?? '12', 10);

  const data = await buildActivityLog(prisma, result.scope, result.context.user.id, {
    q,
    type,
    page: Number.isFinite(page) ? page : 1,
    pageSize: Number.isFinite(pageSize) ? pageSize : 12,
  });

  return NextResponse.json(data);
}
