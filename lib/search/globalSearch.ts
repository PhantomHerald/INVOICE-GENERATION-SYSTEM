import type { InvoiceStatus, Prisma, PrismaClient } from '@prisma/client';
import { formatGhs } from '@/lib/formatGhs';
import {
  clientTenantWhere,
  invoiceTenantWhere,
  paymentTenantWhere,
  receiptTenantWhere,
  serviceTenantWhere,
  type TenantScope,
} from '@/lib/auth/tenantScope';
import { isInvoiceOverdue } from '@/lib/invoiceDue';
import { parseSearchQuery } from './queryParser';
import { bestScore, scoreAmountMatch, scoreTextMatch } from './relevance';
import type {
  GlobalSearchResponse,
  SearchSuggestion,
  SearchSuggestionKind,
} from './searchShared';

export type { GlobalSearchResponse, SearchSuggestion, SearchSuggestionKind } from './searchShared';
export {
  groupSearchSuggestions,
  SEARCH_SECTION_LABELS,
  SEARCH_SECTION_ORDER,
} from './searchShared';

type SearchFilterOptions = {
  from?: Date;
  to?: Date;
  scope?: TenantScope;
  kinds?: SearchSuggestionKind[];
};

const clampLimit = (n: number) => Math.min(80, Math.max(1, Math.floor(n)));

const TEXT_W = { exact: 100, prefix: 82, contains: 62, initials: 44 };
const SOFT_W = { exact: 88, prefix: 70, contains: 52, initials: 36 };

function dateRange(
  field: 'createdAt' | 'issueDate' | 'paymentDate' | 'dueDate',
  filters?: SearchFilterOptions,
) {
  if (!filters?.from && !filters?.to) return undefined;
  const range: { gte?: Date; lte?: Date } = {};
  if (filters.from) range.gte = filters.from;
  if (filters.to) range.lte = filters.to;
  return { [field]: range };
}

function insensitiveContains(q: string, prefix: boolean) {
  return prefix ? { startsWith: q, mode: 'insensitive' as const } : { contains: q, mode: 'insensitive' as const };
}

function amountNear(amount: number): Prisma.FloatFilter {
  const tolerance = Math.max(0.5, amount * 0.015);
  return { gte: amount - tolerance, lte: amount + tolerance };
}

function pushSuggestion(
  bucket: SearchSuggestion[],
  suggestion: SearchSuggestion,
) {
  if ((suggestion.score ?? 0) <= 0) return;
  const existing = bucket.find((s) => s.id === suggestion.id);
  if (existing) {
    if ((suggestion.score ?? 0) > (existing.score ?? 0)) {
      existing.score = suggestion.score;
      existing.matchedOn = suggestion.matchedOn ?? existing.matchedOn;
      existing.subLabel = suggestion.subLabel ?? existing.subLabel;
    }
    return;
  }
  bucket.push(suggestion);
}

export async function globalSearch(
  prisma: PrismaClient,
  rawQ: string,
  limitTotal: number,
  filters?: SearchFilterOptions,
): Promise<GlobalSearchResponse> {
  const started = Date.now();
  const parsed = parseSearchQuery(rawQ);
  const q = parsed.raw;
  if (q.length < 1) {
    return { query: q, tookMs: 0, total: 0, suggestions: [], facets: {} };
  }

  const limit = clampLimit(limitTotal);
  const perKind = Math.max(6, Math.ceil(limit / 5));
  const prefix = q.length === 1;
  const ic = insensitiveContains(q, prefix);

  const invoiceScope = filters?.scope ? invoiceTenantWhere(filters.scope) : {};
  const clientScope = filters?.scope ? clientTenantWhere(filters.scope) : {};
  const serviceScope = filters?.scope ? serviceTenantWhere(filters.scope) : {};
  const paymentScope = filters?.scope ? paymentTenantWhere(filters.scope) : {};
  const receiptScope = filters?.scope ? receiptTenantWhere(filters.scope) : {};
  const taskScope = filters?.scope ? { userId: filters.scope.userId } : {};

  const invoiceOr: Prisma.InvoiceWhereInput[] = [
    { invoiceNumber: ic },
    { notes: ic },
    { paymentTerms: ic },
    { client: { name: ic } },
    { client: { company: ic } },
    { client: { email: ic } },
    { client: { phone: ic } },
    { items: { some: { description: ic } } },
    { receipt: { is: { receiptNumber: ic } } },
  ];

  if (parsed.statusHints.length > 0) invoiceOr.push({ status: { in: parsed.statusHints as InvoiceStatus[] } });
  if (parsed.paymentStatusHints.length > 0) invoiceOr.push({ paymentStatus: { in: parsed.paymentStatusHints } });
  if (parsed.wantsReceipt) invoiceOr.push({ receipt: { isNot: null } });
  if (parsed.wantsOverdue) {
    invoiceOr.push({
      dueDate: { lt: new Date() },
      paymentStatus: { notIn: ['paid'] },
      status: { notIn: ['PAID', 'CANCELLED'] },
    });
  }
  if (parsed.amount !== null) {
    invoiceOr.push(
      { total: amountNear(parsed.amount) },
      { amountDue: amountNear(parsed.amount) },
      { depositAmount: amountNear(parsed.amount) },
    );
  }

  const clientOr: Prisma.ClientWhereInput[] = [
    { name: ic },
    { company: ic },
    { email: ic },
    { phone: ic },
    { address: ic },
  ];

  const serviceOr: Prisma.ServiceWhereInput[] = [
    { name: ic },
    { category: ic },
    { description: ic },
  ];
  if (parsed.amount !== null) serviceOr.push({ price: amountNear(parsed.amount) });

  const taskOr: Prisma.TaskWhereInput[] = [{ title: ic }, { notes: ic }];
  if (parsed.tokens.includes('urgent')) taskOr.push({ priority: 'URGENT' });
  if (parsed.tokens.includes('high')) taskOr.push({ priority: 'HIGH' });
  if (parsed.tokens.includes('done') || parsed.tokens.includes('completed')) taskOr.push({ completed: true });
  if (parsed.tokens.includes('open') || parsed.tokens.includes('todo')) taskOr.push({ completed: false });

  const paymentOr: Prisma.PaymentWhereInput[] = [
    { transactionRef: ic },
    { notes: ic },
    { invoice: { invoiceNumber: ic } },
    { invoice: { client: { name: ic } } },
    { invoice: { client: { company: ic } } },
    { invoice: { client: { email: ic } } },
  ];
  if (parsed.paymentMethodHints.length > 0) {
    paymentOr.push({ paymentMethod: { in: parsed.paymentMethodHints } });
  }
  if (parsed.amount !== null) paymentOr.push({ amount: amountNear(parsed.amount) });

  const receiptOr: Prisma.ReceiptWhereInput[] = [
    { receiptNumber: ic },
    { notes: ic },
    { invoice: { invoiceNumber: ic } },
    { invoice: { client: { name: ic } } },
    { invoice: { client: { company: ic } } },
    { invoice: { client: { email: ic } } },
  ];
  if (parsed.amount !== null) receiptOr.push({ totalAmount: amountNear(parsed.amount) });

  const [invoices, clients, services, tasks, payments, receipts] = await Promise.all([
    prisma.invoice.findMany({
      where: { AND: [invoiceScope, { OR: invoiceOr }, dateRange('issueDate', filters) ?? {}] },
      take: perKind * 3,
      orderBy: { createdAt: 'desc' },
      include: { client: true, items: { select: { description: true } }, receipt: { select: { id: true, receiptNumber: true } } },
    }),
    prisma.client.findMany({
      where: { AND: [clientScope, { OR: clientOr }, dateRange('createdAt', filters) ?? {}] },
      take: perKind * 2,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.service.findMany({
      where: { AND: [serviceScope, { OR: serviceOr }, dateRange('createdAt', filters) ?? {}] },
      take: perKind * 2,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.task.findMany({
      where: { AND: [taskScope, { OR: taskOr }, dateRange('dueDate', filters) ?? {}] },
      take: perKind * 2,
      orderBy: { dueDate: 'asc' },
    }),
    prisma.payment.findMany({
      where: { AND: [paymentScope, { OR: paymentOr }, dateRange('paymentDate', filters) ?? {}] },
      include: { invoice: { include: { client: true } } },
      take: parsed.wantsPayment ? perKind * 3 : perKind * 2,
      orderBy: { paymentDate: 'desc' },
    }),
    prisma.receipt.findMany({
      where: { AND: [receiptScope, { OR: receiptOr }, dateRange('issueDate', filters) ?? {}] },
      include: { invoice: { include: { client: true } } },
      take: parsed.wantsReceipt ? perKind * 3 : perKind * 2,
      orderBy: { issueDate: 'desc' },
    }),
  ]);

  const out: SearchSuggestion[] = [];

  for (const nav of parsed.navigationHits) {
    pushSuggestion(out, {
      id: nav.id,
      kind: 'keyword',
      label: nav.label,
      subLabel: nav.subLabel,
      href: nav.href,
      badge: nav.badge,
      score: 120,
      matchedOn: 'navigation',
    });
  }

  if (parsed.wantsRevenue) {
    pushSuggestion(out, {
      id: `kw-revenue-${q}`,
      kind: 'keyword',
      label: 'Revenue dashboard',
      subLabel: 'Open revenue trends and financial performance',
      href: '/finance',
      badge: 'Revenue',
      score: 110,
      matchedOn: 'keyword',
    });
  }

  for (const inv of invoices) {
    const itemText = inv.items.map((i) => i.description).join(' ');
    const match = bestScore(
      scoreTextMatch(q, inv.invoiceNumber, TEXT_W),
      scoreTextMatch(q, inv.client.name, SOFT_W),
      scoreTextMatch(q, inv.client.company, SOFT_W),
      scoreTextMatch(q, inv.client.email, SOFT_W),
      scoreTextMatch(q, inv.notes, SOFT_W),
      scoreTextMatch(q, inv.paymentTerms, SOFT_W),
      scoreTextMatch(q, itemText, SOFT_W),
      scoreTextMatch(q, inv.receipt?.receiptNumber, SOFT_W),
      scoreAmountMatch(parsed.amount, inv.total, inv.amountDue, inv.depositAmount),
    );
    if (parsed.wantsOverdue && !isInvoiceOverdue({
      status: inv.status,
      paymentStatus: inv.paymentStatus,
      dueDate: inv.dueDate,
      amountDue: inv.amountDue,
      total: inv.total,
      depositAmount: inv.depositAmount,
    })) {
      continue;
    }

    const overdue = isInvoiceOverdue({
      status: inv.status,
      paymentStatus: inv.paymentStatus,
      dueDate: inv.dueDate,
      amountDue: inv.amountDue,
      total: inv.total,
      depositAmount: inv.depositAmount,
    });
    const paymentStatusLabel = overdue
      ? 'overdue'
      : inv.paymentStatus.toLowerCase() === 'partial'
        ? 'partially paid'
        : inv.paymentStatus.toLowerCase();

    pushSuggestion(out, {
      id: `inv-${inv.id}`,
      kind: 'invoice',
      label: inv.invoiceNumber,
      subLabel: `${inv.client.name} · ${inv.status.toLowerCase()} · ${paymentStatusLabel}`,
      href: `/invoices/${inv.id}`,
      badge: formatGhs(inv.total),
      score: match.score,
      matchedOn: match.matchedOn,
    });
  }

  for (const c of clients) {
    const match = bestScore(
      scoreTextMatch(q, c.name, TEXT_W),
      scoreTextMatch(q, c.company, SOFT_W),
      scoreTextMatch(q, c.email, SOFT_W),
      scoreTextMatch(q, c.phone, SOFT_W),
      scoreTextMatch(q, c.address, SOFT_W),
    );
    pushSuggestion(out, {
      id: `cli-${c.id}`,
      kind: 'client',
      label: c.name,
      subLabel: [c.company, c.email, c.phone].filter(Boolean).join(' · ') || undefined,
      href: '/clients',
      badge: 'Client',
      score: match.score,
      matchedOn: match.matchedOn,
    });
  }

  for (const s of services) {
    const match = bestScore(
      scoreTextMatch(q, s.name, TEXT_W),
      scoreTextMatch(q, s.category, SOFT_W),
      scoreTextMatch(q, s.description, SOFT_W),
      scoreAmountMatch(parsed.amount, s.price),
    );
    pushSuggestion(out, {
      id: `svc-${s.id}`,
      kind: 'service',
      label: s.name,
      subLabel: s.category,
      href: '/services',
      badge: `${formatGhs(s.price)}${s.isHourly ? ' / hr' : ''}`,
      score: match.score,
      matchedOn: match.matchedOn,
    });
  }

  for (const t of tasks) {
    const match = bestScore(scoreTextMatch(q, t.title, TEXT_W), scoreTextMatch(q, t.notes, SOFT_W));
    pushSuggestion(out, {
      id: `tsk-${t.id}`,
      kind: 'task',
      label: t.title,
      subLabel: `${t.dueDate.toLocaleDateString('en-GB')} · ${t.priority.toLowerCase()}`,
      href: '/tasks',
      badge: t.completed ? 'Done' : 'Open',
      score: match.score,
      matchedOn: match.matchedOn,
    });
  }

  for (const p of payments) {
    const match = bestScore(
      scoreTextMatch(q, p.invoice.invoiceNumber, SOFT_W),
      scoreTextMatch(q, p.invoice.client.name, SOFT_W),
      scoreTextMatch(q, p.transactionRef, TEXT_W),
      scoreTextMatch(q, p.notes, SOFT_W),
      scoreAmountMatch(parsed.amount, p.amount),
    );
    pushSuggestion(out, {
      id: `pay-${p.id}`,
      kind: 'payment',
      label: `Payment · ${p.invoice.invoiceNumber}`,
      subLabel: `${p.invoice.client.name} · ${p.paymentMethod.replace(/_/g, ' ').toLowerCase()} · ${p.paymentDate.toLocaleDateString('en-GB')}`,
      href: `/invoices/${p.invoice.id}`,
      badge: formatGhs(p.amount),
      score: match.score,
      matchedOn: match.matchedOn,
    });
  }

  for (const r of receipts) {
    const match = bestScore(
      scoreTextMatch(q, r.receiptNumber, TEXT_W),
      scoreTextMatch(q, r.invoice.invoiceNumber, SOFT_W),
      scoreTextMatch(q, r.invoice.client.name, SOFT_W),
      scoreTextMatch(q, r.notes, SOFT_W),
      scoreAmountMatch(parsed.amount, r.totalAmount),
    );
    pushSuggestion(out, {
      id: `rcp-${r.id}`,
      kind: 'receipt',
      label: r.receiptNumber,
      subLabel: `${r.invoice.client.name} · ${r.invoice.invoiceNumber} · ${r.issueDate.toLocaleDateString('en-GB')}`,
      href: `/receipts/${r.id}`,
      badge: formatGhs(r.totalAmount),
      score: match.score,
      matchedOn: match.matchedOn,
    });
  }

  let ranked = out.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

  if (filters?.kinds?.length) {
    const allowed = new Set(filters.kinds);
    ranked = ranked.filter((s) => allowed.has(s.kind));
  }

  const suggestions = ranked.slice(0, limit);
  const facets: Partial<Record<SearchSuggestionKind, number>> = {};
  for (const s of ranked) {
    facets[s.kind] = (facets[s.kind] ?? 0) + 1;
  }

  return {
    query: q,
    tookMs: Date.now() - started,
    total: ranked.length,
    suggestions,
    facets,
  };
}

/** Back-compat wrapper used by suggest API and search page. */
export async function searchSuggestions(
  prisma: PrismaClient,
  rawQ: string,
  limitTotal: number,
  filters?: SearchFilterOptions,
): Promise<SearchSuggestion[]> {
  const result = await globalSearch(prisma, rawQ, limitTotal, filters);
  return result.suggestions;
}
