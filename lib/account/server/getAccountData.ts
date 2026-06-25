import type { MembershipRole } from '@prisma/client';
import type { PrismaClient } from '@prisma/client';
import { formatGhs } from '@/lib/formatGhs';
import type { TenantScope } from '@/lib/auth/tenantScope';
import { clientTenantWhere, invoiceTenantWhere, paymentTenantWhere } from '@/lib/auth/tenantScope';
import { getUserExtras } from '@/lib/account/mockStore';
import type {
  AccountBundle,
  AccountOverview,
  AccountStats,
  AccountStatus,
  ActivityLogItem,
  ActiveSession,
  ActivityQuery,
  PaginatedActivity,
  SubscriptionPlan,
  UserProfile,
  BusinessProfile,
} from '@/lib/account/types';

function roleLabel(role: MembershipRole | null, accountType: string): string {
  if (role === 'OWNER') return 'Business Owner';
  if (role === 'ADMIN') return 'Administrator';
  if (role === 'STAFF') return 'Staff Member';
  return accountType === 'TEAM' ? 'Team Member' : 'Business Owner';
}

function accountStatusFor(userId: string): AccountStatus {
  const extras = getUserExtras(userId);
  if (extras.pendingDeletion) return 'pending_deletion';
  if (extras.deactivated) return 'deactivated';
  return 'active';
}

export async function getAccountStats(
  prisma: PrismaClient,
  scope: TenantScope,
): Promise<AccountStats> {
  const invoiceWhere = invoiceTenantWhere(scope);
  const clientWhere = clientTenantWhere(scope);

  const [totalCustomers, totalInvoices, paidInvoices, outstandingInvoices, payments] =
    await Promise.all([
      prisma.client.count({ where: clientWhere }),
      prisma.invoice.count({ where: invoiceWhere }),
      prisma.invoice.count({
        where: { ...invoiceWhere, paymentStatus: { in: ['paid', 'PAID'] } },
      }),
      prisma.invoice.count({
        where: {
          ...invoiceWhere,
          paymentStatus: { notIn: ['paid', 'PAID'] },
          status: { not: 'CANCELLED' },
        },
      }),
      prisma.payment.aggregate({
        where: paymentTenantWhere(scope),
        _sum: { amount: true },
      }),
    ]);

  return {
    totalCustomers,
    totalInvoices,
    paidInvoices,
    outstandingInvoices,
    revenueGenerated: payments._sum.amount ?? 0,
  };
}

function defaultPlan(): SubscriptionPlan {
  return {
    name: 'Professional',
    status: 'active',
    billingCycle: 'monthly',
    nextRenewalDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 18).toISOString(),
    priceLabel: formatGhs(49),
  };
}

export async function buildAccountBundle(
  prisma: PrismaClient,
  scope: TenantScope,
  userId: string,
): Promise<AccountBundle> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: {
      memberships: {
        take: 1,
        orderBy: { createdAt: 'asc' },
        include: { workspace: true },
      },
    },
  });

  const membership = user.memberships[0] ?? null;
  const workspace = membership?.workspace ?? null;
  const extras = getUserExtras(userId);
  const stats = await getAccountStats(prisma, scope);
  const plan = defaultPlan();

  const profile: UserProfile = {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    jobTitle: extras.jobTitle,
    timezone: extras.timezone,
    language: extras.language,
    profileImageUrl: extras.profileImageUrl,
    role: roleLabel(membership?.role ?? null, user.accountType),
    accountStatus: accountStatusFor(userId),
    memberSince: user.createdAt.toISOString(),
  };

  const business: BusinessProfile = {
    businessName: workspace?.name ?? user.name,
    businessEmail: workspace?.email ?? user.email,
    businessPhone: workspace?.phone ?? user.phone,
    website: extras.businessExtras.website,
    industry: extras.businessExtras.industry,
    country: extras.businessExtras.country,
    stateRegion: extras.businessExtras.stateRegion,
    city: extras.businessExtras.city,
    streetAddress: extras.businessExtras.streetAddress,
    postalCode: extras.businessExtras.postalCode,
    taxId: extras.businessExtras.taxId,
    vatNumber: extras.businessExtras.vatNumber,
    logoUrl: workspace?.logoUrl ?? null,
  };

  const overview: AccountOverview = { profile, business, stats, plan };

  const sessions: ActiveSession[] = [
    {
      id: 'sess_current',
      deviceName: 'This device',
      browser: 'Current browser',
      os: 'Detected on login',
      lastActive: new Date().toISOString(),
      location: 'Accra, Ghana',
      isCurrent: true,
    },
    {
      id: 'sess_2',
      deviceName: 'MacBook Pro',
      browser: 'Chrome 124',
      os: 'macOS Sonoma',
      lastActive: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      location: 'Accra, Ghana',
      isCurrent: false,
    },
  ];

  return {
    overview,
    security: { ...extras.security },
    sessions,
    billing: {
      plan,
      paymentMethods: extras.paymentMethods,
      history: extras.billingHistory,
    },
    notifications: { ...extras.notifications },
  };
}

export async function buildActivityLog(
  prisma: PrismaClient,
  scope: TenantScope,
  userId: string,
  query: ActivityQuery,
): Promise<PaginatedActivity> {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(50, Math.max(5, query.pageSize ?? 12));
  const q = (query.q ?? '').trim().toLowerCase();
  const typeFilter = query.type && query.type !== 'all' ? query.type : null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { firstName: true, lastName: true, email: true, createdAt: true },
  });
  const actor =
    user && (user.firstName || user.lastName)
      ? `${user.firstName} ${user.lastName}`.trim()
      : user?.email ?? 'You';

  const [invoices, clients] = await Promise.all([
    prisma.invoice.findMany({
      where: invoiceTenantWhere(scope),
      orderBy: { createdAt: 'desc' },
      take: 40,
      select: { id: true, invoiceNumber: true, createdAt: true },
    }),
    prisma.client.findMany({
      where: clientTenantWhere(scope),
      orderBy: { createdAt: 'desc' },
      take: 40,
      select: { id: true, name: true, createdAt: true },
    }),
  ]);

  const items: ActivityLogItem[] = [];

  if (user) {
    items.push({
      id: `acct_${userId}`,
      type: 'profile_update',
      description: 'Account created',
      at: user.createdAt.toISOString(),
      actor,
    });
  }

  items.push({
    id: 'login_mock_1',
    type: 'login',
    description: 'Signed in successfully',
    at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    actor,
  });

  for (const inv of invoices) {
    items.push({
      id: `inv_${inv.id}`,
      type: 'invoice_created',
      description: `Invoice ${inv.invoiceNumber} created`,
      at: inv.createdAt.toISOString(),
      actor,
    });
  }

  for (const client of clients) {
    items.push({
      id: `cli_${client.id}`,
      type: 'customer_created',
      description: `Customer "${client.name}" added`,
      at: client.createdAt.toISOString(),
      actor,
    });
  }

  items.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

  let filtered = items;
  if (typeFilter) filtered = filtered.filter((row) => row.type === typeFilter);
  if (q) {
    filtered = filtered.filter(
      (row) =>
        row.description.toLowerCase().includes(q) ||
        row.type.replace(/_/g, ' ').includes(q) ||
        row.actor.toLowerCase().includes(q),
    );
  }

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const pageItems = filtered.slice(start, start + pageSize);

  return { items: pageItems, total, page, pageSize };
}
