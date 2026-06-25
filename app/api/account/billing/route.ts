import { NextResponse } from 'next/server';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';

export async function GET() {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json(result.bundle.billing);
}
