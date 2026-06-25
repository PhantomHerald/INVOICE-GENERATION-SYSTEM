import { NextResponse } from 'next/server';
import { markDeactivated } from '@/lib/account/mockStore';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';

export async function POST(request: Request) {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { confirmation?: string } | null;
  if (body?.confirmation !== 'CONFIRM') {
    return NextResponse.json({ message: 'Type CONFIRM to deactivate your account' }, { status: 400 });
  }

  markDeactivated(result.context.user.id);
  return NextResponse.json({ ok: true, status: 'deactivated' });
}
