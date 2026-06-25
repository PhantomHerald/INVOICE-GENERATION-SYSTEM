import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserExtras, patchUserExtras } from '@/lib/account/mockStore';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';
import type { UpdateProfileInput } from '@/lib/account/types';

export async function PATCH(request: Request) {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as UpdateProfileInput | null;
  if (!body) {
    return NextResponse.json({ message: 'Invalid body' }, { status: 400 });
  }

  const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : undefined;
  const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : undefined;
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : undefined;

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ message: 'Enter a valid email address' }, { status: 400 });
  }

  if (email && email !== result.context.user.email) {
    const taken = await prisma.user.findUnique({ where: { email } });
    if (taken) {
      return NextResponse.json({ message: 'Email is already in use' }, { status: 409 });
    }
  }

  const userUpdate: Record<string, unknown> = {};
  if (firstName !== undefined) userUpdate.firstName = firstName;
  if (lastName !== undefined) userUpdate.lastName = lastName;
  if (email !== undefined) userUpdate.email = email;
  if (body.phone !== undefined) userUpdate.phone = body.phone?.trim() || null;
  if (firstName !== undefined || lastName !== undefined) {
    const fn = firstName ?? result.context.user.firstName;
    const ln = lastName ?? result.context.user.lastName;
    userUpdate.name = `${fn} ${ln}`.trim();
  }

  if (Object.keys(userUpdate).length > 0) {
    await prisma.user.update({
      where: { id: result.context.user.id },
      data: userUpdate,
    });
  }

  const extrasPatch: Parameters<typeof patchUserExtras>[1] = {};
  if (body.jobTitle !== undefined) extrasPatch.jobTitle = body.jobTitle?.trim() || null;
  if (body.timezone !== undefined) extrasPatch.timezone = body.timezone;
  if (body.language !== undefined) extrasPatch.language = body.language;
  if (body.profileImageUrl !== undefined) extrasPatch.profileImageUrl = body.profileImageUrl;

  if (Object.keys(extrasPatch).length > 0) {
    patchUserExtras(result.context.user.id, extrasPatch);
  }

  const refreshed = await requireAccountBundle();
  return NextResponse.json({
    ok: true,
    overview: refreshed?.bundle.overview,
  });
}

export async function GET() {
  const result = await requireAccountBundle();
  if (!result) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  const extras = getUserExtras(result.context.user.id);
  return NextResponse.json({ profile: result.bundle.overview.profile, extras });
}
