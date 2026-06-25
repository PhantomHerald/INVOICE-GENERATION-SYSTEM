import { NextResponse } from 'next/server';
import { buildPermissionCatalogPayload } from '@/lib/rbac/catalogPayload';
import { getCurrentContext } from '@/lib/auth/getCurrentUser';

/** Returns the full static permission catalog for any signed-in workspace member. */
export async function GET() {
  const ctx = await getCurrentContext();
  if (!ctx) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json(buildPermissionCatalogPayload(), {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
