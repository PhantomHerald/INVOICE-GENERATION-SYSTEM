import { NextResponse } from 'next/server';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';
import type { SupportRequestInput } from '@/lib/account/types';

export async function POST(request: Request) {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as SupportRequestInput | null;
  if (!body?.subject?.trim() || !body?.category?.trim() || !body?.message?.trim()) {
    return NextResponse.json({ message: 'Subject, category, and message are required' }, { status: 400 });
  }

  // Backend hook: integrate with helpdesk / email service.
  console.info('[support]', {
    userId: result.context.user.id,
    subject: body.subject.trim(),
    category: body.category.trim(),
    message: body.message.trim(),
  });

  return NextResponse.json({
    ok: true,
    ticketId: `TKT-${Date.now().toString(36).toUpperCase()}`,
  });
}
