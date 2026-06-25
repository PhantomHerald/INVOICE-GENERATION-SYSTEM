import { NextResponse } from 'next/server';
import { patchNotifications } from '@/lib/account/mockStore';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';
import type { NotificationSettings } from '@/lib/account/types';

export async function GET() {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ notifications: result.bundle.notifications });
}

export async function PATCH(request: Request) {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Partial<NotificationSettings> | null;
  if (!body) {
    return NextResponse.json({ message: 'Invalid body' }, { status: 400 });
  }

  const notifications = patchNotifications(result.context.user.id, body);
  return NextResponse.json({ ok: true, notifications });
}
