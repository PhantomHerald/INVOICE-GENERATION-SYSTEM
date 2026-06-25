import { NextResponse } from 'next/server';
import { setTwoFactor } from '@/lib/account/mockStore';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';

export async function POST(request: Request) {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { enabled?: boolean } | null;
  if (typeof body?.enabled !== 'boolean') {
    return NextResponse.json({ message: 'enabled boolean required' }, { status: 400 });
  }

  const security = setTwoFactor(result.context.user.id, body.enabled);
  return NextResponse.json({ ok: true, security });
}
