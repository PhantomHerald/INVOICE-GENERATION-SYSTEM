import { NextResponse } from 'next/server';
import { markPendingDeletion } from '@/lib/account/mockStore';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';

export async function POST(request: Request) {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { confirmation?: string } | null;
  if (body?.confirmation !== 'DELETE ACCOUNT') {
    return NextResponse.json(
      { message: 'Type DELETE ACCOUNT to confirm permanent deletion' },
      { status: 400 },
    );
  }

  markPendingDeletion(result.context.user.id);
  // Backend hook: queue async deletion job, revoke sessions, notify billing.
  return NextResponse.json({ ok: true, status: 'pending_deletion' });
}
