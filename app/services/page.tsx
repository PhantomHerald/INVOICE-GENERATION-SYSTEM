import { connection } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireCurrentContext } from '@/lib/auth/requireCurrentContext';
import { scopeFromContext, serviceTenantWhere } from '@/lib/auth/tenantScope';
import ServicesPageView from '@/components/services/ServicesPageView';
import './services.css';

export default async function ServicesPage() {
  await connection();
  const context = await requireCurrentContext();
  const scope = scopeFromContext(context);

  const services = await prisma.service.findMany({
    where: serviceTenantWhere(scope),
    orderBy: { category: 'asc' },
    select: {
      id: true,
      name: true,
      category: true,
      description: true,
      price: true,
      isHourly: true,
    },
  });

  return <ServicesPageView services={services} />;
}
