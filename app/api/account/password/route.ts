import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';
import type { ChangePasswordInput } from '@/lib/account/types';

function passwordStrength(pw: string): 'weak' | 'fair' | 'strong' {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score >= 4) return 'strong';
  if (score >= 2) return 'fair';
  return 'weak';
}

export async function POST(request: Request) {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as ChangePasswordInput | null;
  if (!body?.currentPassword || !body?.newPassword || !body?.confirmPassword) {
    return NextResponse.json({ message: 'All password fields are required' }, { status: 400 });
  }

  if (body.newPassword !== body.confirmPassword) {
    return NextResponse.json({ message: 'New passwords do not match' }, { status: 400 });
  }

  if (body.newPassword.length < 8) {
    return NextResponse.json({ message: 'Password must be at least 8 characters' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: result.context.user.id } });
  if (!user) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  const ok = await bcrypt.compare(body.currentPassword, user.password);
  if (!ok) {
    return NextResponse.json({ message: 'Current password is incorrect' }, { status: 401 });
  }

  const hash = await bcrypt.hash(body.newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hash },
  });

  return NextResponse.json({
    ok: true,
    strength: passwordStrength(body.newPassword),
  });
}
