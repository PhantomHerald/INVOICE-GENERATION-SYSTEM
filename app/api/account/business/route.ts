import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { patchBusinessExtras } from '@/lib/account/mockStore';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';
import type { UpdateBusinessInput } from '@/lib/account/types';

export async function PATCH(request: Request) {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as UpdateBusinessInput | null;
  if (!body) {
    return NextResponse.json({ message: 'Invalid body' }, { status: 400 });
  }

  const workspaceId = result.context.workspace?.id ?? null;
  const workspaceUpdate: Record<string, unknown> = {};

  if (body.businessName !== undefined) workspaceUpdate.name = body.businessName.trim();
  if (body.businessEmail !== undefined) workspaceUpdate.email = body.businessEmail?.trim() || null;
  if (body.businessPhone !== undefined) workspaceUpdate.phone = body.businessPhone?.trim() || null;
  if (body.logoUrl !== undefined) workspaceUpdate.logoUrl = body.logoUrl;

  if (workspaceId && Object.keys(workspaceUpdate).length > 0) {
    await prisma.workspace.update({
      where: { id: workspaceId },
      data: workspaceUpdate,
    });
  } else if (!workspaceId && body.businessName) {
    await prisma.user.update({
      where: { id: result.context.user.id },
      data: { name: body.businessName.trim() },
    });
  }

  const extrasPatch: Parameters<typeof patchBusinessExtras>[1] = {};
  if (body.website !== undefined) extrasPatch.website = body.website?.trim() || null;
  if (body.industry !== undefined) extrasPatch.industry = body.industry?.trim() || null;
  if (body.country !== undefined) extrasPatch.country = body.country?.trim() || null;
  if (body.stateRegion !== undefined) extrasPatch.stateRegion = body.stateRegion?.trim() || null;
  if (body.city !== undefined) extrasPatch.city = body.city?.trim() || null;
  if (body.streetAddress !== undefined) extrasPatch.streetAddress = body.streetAddress?.trim() || null;
  if (body.postalCode !== undefined) extrasPatch.postalCode = body.postalCode?.trim() || null;
  if (body.taxId !== undefined) extrasPatch.taxId = body.taxId?.trim() || null;
  if (body.vatNumber !== undefined) extrasPatch.vatNumber = body.vatNumber?.trim() || null;

  if (Object.keys(extrasPatch).length > 0) {
    patchBusinessExtras(result.context.user.id, extrasPatch);
  }

  const refreshed = await requireAccountBundle();
  return NextResponse.json({
    ok: true,
    business: refreshed?.bundle.overview.business,
  });
}
