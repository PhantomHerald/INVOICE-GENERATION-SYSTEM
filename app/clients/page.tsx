import { connection } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireCurrentContext } from '@/lib/auth/requireCurrentContext';
import { clientTenantWhere, scopeFromContext } from '@/lib/auth/tenantScope';
import ClientsPageView from '@/components/clients/ClientsPageView';
import './clients.css';

export default async function ClientsPage() {
  await connection();
  const context = await requireCurrentContext();
  const scope = scopeFromContext(context);

  const clients = await prisma.client.findMany({
    where: clientTenantWhere(scope),
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      company: true,
      email: true,
      phone: true,
    },
  });

  return <ClientsPageView clients={clients} />;
}
