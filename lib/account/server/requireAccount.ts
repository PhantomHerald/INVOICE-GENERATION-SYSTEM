import { getCurrentContext } from '@/lib/auth/getCurrentUser';
import { scopeFromContext } from '@/lib/auth/tenantScope';
import { prisma } from '@/lib/prisma';
import { buildAccountBundle } from '@/lib/account/server/getAccountData';

export async function requireAccountBundle() {
  const context = await getCurrentContext();
  if (!context) return null;
  const scope = scopeFromContext(context);
  const bundle = await buildAccountBundle(prisma, scope, context.user.id);
  return { context, scope, bundle };
}
