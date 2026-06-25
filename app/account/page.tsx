import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { requireCurrentContext } from '@/lib/auth/requireCurrentContext';
import { scopeFromContext } from '@/lib/auth/tenantScope';
import { prisma } from '@/lib/prisma';
import { buildAccountBundle } from '@/lib/account/server/getAccountData';
import AccountShell from '@/components/account/AccountShell';

export default async function AccountPage() {
  await connection();
  const context = await requireCurrentContext();
  if (!context) redirect('/login');

  const scope = scopeFromContext(context);
  const bundle = await buildAccountBundle(prisma, scope, context.user.id);

  return (
    <Suspense fallback={null}>
      <AccountShell initialBundle={bundle} />
    </Suspense>
  );
}
