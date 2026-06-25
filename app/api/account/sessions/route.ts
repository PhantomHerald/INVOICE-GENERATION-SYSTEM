import { NextResponse } from 'next/server';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';

export async function GET() {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ sessions: result.bundle.sessions });
}

export async function DELETE(request: Request) {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ message: 'Session id required' }, { status: 400 });
  }

  if (id === 'sess_current') {
    return NextResponse.json({ message: 'Use logout to end the current session' }, { status: 400 });
  }

  const sessions = result.bundle.sessions.filter((s) => s.id !== id);
  return NextResponse.json({ ok: true, sessions });
}
