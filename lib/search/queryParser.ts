export type ParsedSearchQuery = {
  raw: string;
  normalized: string;
  tokens: string[];
  compact: string;
  amount: number | null;
  wantsReceipt: boolean;
  wantsRevenue: boolean;
  wantsPayment: boolean;
  wantsOverdue: boolean;
  wantsProforma: boolean;
  wantsFinal: boolean;
  wantsCancelled: boolean;
  statusHints: Array<'PAID' | 'PARTIALLY_PAID' | 'FINAL' | 'PROFORMA' | 'CANCELLED'>;
  paymentStatusHints: string[];
  paymentMethodHints: Array<'CASH' | 'BANK_TRANSFER' | 'MOBILE_MONEY' | 'CREDIT_CARD' | 'OTHER'>;
  navigationHits: Array<{ id: string; label: string; subLabel: string; href: string; badge: string }>;
};

const NAV_SHORTCUTS: Array<{
  id: string;
  label: string;
  subLabel: string;
  href: string;
  badge: string;
  triggers: string[];
}> = [
  { id: 'nav-dashboard', label: 'Dashboard', subLabel: 'Home overview & metrics', href: '/', badge: 'Page', triggers: ['dashboard', 'home', 'overview'] },
  { id: 'nav-finance', label: 'Financial dashboard', subLabel: 'Revenue, trends & analytics', href: '/finance', badge: 'Page', triggers: ['finance', 'financial', 'revenue', 'analytics'] },
  { id: 'nav-invoices', label: 'All invoices', subLabel: 'Browse and manage invoices', href: '/invoices', badge: 'Page', triggers: ['invoices', 'invoice', 'billing'] },
  { id: 'nav-new-invoice', label: 'Create invoice', subLabel: 'Issue a new invoice', href: '/invoices/new', badge: 'Action', triggers: ['new invoice', 'create invoice', 'issue invoice'] },
  { id: 'nav-clients', label: 'Clients', subLabel: 'Client directory', href: '/clients', badge: 'Page', triggers: ['clients', 'client', 'customers', 'customer'] },
  { id: 'nav-services', label: 'Service catalog', subLabel: 'Products & services you offer', href: '/services', badge: 'Page', triggers: ['services', 'service', 'catalog', 'products'] },
  { id: 'nav-receipts', label: 'Receipts', subLabel: 'Payment receipts history', href: '/receipts', badge: 'Page', triggers: ['receipts', 'receipt'] },
  { id: 'nav-tasks', label: 'Tasks & calendar', subLabel: 'Schedule and track work', href: '/tasks', badge: 'Page', triggers: ['tasks', 'task', 'calendar', 'schedule'] },
];

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .split(/[\s,./_-]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function compactAlnum(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parseAmount(raw: string): number | null {
  const q = raw.trim();
  const ghs = q.match(/(?:ghs|₵)\s*([\d,]+(?:\.\d+)?)/i);
  if (ghs) {
    const n = parseFloat(ghs[1].replace(/,/g, ''));
    return Number.isFinite(n) ? n : null;
  }
  const usd = q.match(/\$\s*([\d,]+(?:\.\d+)?)/);
  if (usd) {
    const n = parseFloat(usd[1].replace(/,/g, ''));
    return Number.isFinite(n) ? n : null;
  }
  if (/^[\d,]+(?:\.\d+)?$/.test(q)) {
    const n = parseFloat(q.replace(/,/g, ''));
    return Number.isFinite(n) ? n : null;
  }
  const embedded = q.match(/\b([\d,]+(?:\.\d+)?)\b/);
  if (embedded) {
    const n = parseFloat(embedded[1].replace(/,/g, ''));
    if (Number.isFinite(n) && n > 0) return n;
  }
  return null;
}

export function parseSearchQuery(rawQ: string): ParsedSearchQuery {
  const raw = rawQ.trim();
  const normalized = raw.toLowerCase();
  const tokens = tokenize(raw);
  const tokenSet = new Set(tokens);
  const compact = compactAlnum(raw);

  const wantsReceipt = tokenSet.has('receipt') || tokenSet.has('receipts');
  const wantsRevenue =
    tokenSet.has('revenue') || tokenSet.has('revenues') || tokenSet.has('sales') || tokenSet.has('income');
  const wantsPayment =
    tokenSet.has('payment') ||
    tokenSet.has('payments') ||
    tokenSet.has('paid') ||
    tokenSet.has('pending') ||
    tokenSet.has('partially') ||
    tokenSet.has('partial') ||
    normalized.includes('pending payment') ||
    normalized.includes('partially paid');
  const wantsOverdue = tokenSet.has('overdue') || tokenSet.has('pastdue') || normalized.includes('past due');
  const wantsProforma = tokenSet.has('proforma') || tokenSet.has('draft');
  const wantsFinal = tokenSet.has('final') || tokenSet.has('finalized');
  const wantsCancelled = tokenSet.has('cancelled') || tokenSet.has('canceled') || tokenSet.has('void');

  const statusHints: ParsedSearchQuery['statusHints'] = [];
  if (wantsProforma) statusHints.push('PROFORMA');
  if (wantsFinal) statusHints.push('FINAL');
  if (wantsCancelled) statusHints.push('CANCELLED');
  if (tokenSet.has('paid') && !tokenSet.has('partial') && !tokenSet.has('partially')) statusHints.push('PAID');
  if (tokenSet.has('partial') || tokenSet.has('partially') || normalized.includes('partially paid')) {
    statusHints.push('PARTIALLY_PAID');
  }
  if (tokenSet.has('pending') || tokenSet.has('unpaid') || normalized.includes('pending payment')) {
    statusHints.push('FINAL');
  }

  const paymentStatusHints: string[] = [];
  if (tokenSet.has('paid')) paymentStatusHints.push('paid');
  if (tokenSet.has('pending') || tokenSet.has('unpaid')) paymentStatusHints.push('pending');
  if (tokenSet.has('partial') || tokenSet.has('partially')) paymentStatusHints.push('partial');

  const paymentMethodHints: ParsedSearchQuery['paymentMethodHints'] = [];
  if (tokenSet.has('cash')) paymentMethodHints.push('CASH');
  if (tokenSet.has('bank') || normalized.includes('bank transfer')) paymentMethodHints.push('BANK_TRANSFER');
  if (tokenSet.has('momo') || normalized.includes('mobile money') || tokenSet.has('mtn') || tokenSet.has('telecel')) {
    paymentMethodHints.push('MOBILE_MONEY');
  }
  if (tokenSet.has('card') || normalized.includes('credit card')) paymentMethodHints.push('CREDIT_CARD');

  const navigationHits = NAV_SHORTCUTS.filter((nav) => {
    if (normalized === nav.label.toLowerCase()) return true;
    return nav.triggers.some((t) => normalized === t || normalized.includes(t) || t.startsWith(normalized));
  }).map(({ id, label, subLabel, href, badge }) => ({ id, label, subLabel, href, badge }));

  return {
    raw,
    normalized,
    tokens,
    compact,
    amount: parseAmount(raw),
    wantsReceipt,
    wantsRevenue,
    wantsPayment,
    wantsOverdue,
    wantsProforma,
    wantsFinal,
    wantsCancelled,
    statusHints,
    paymentStatusHints,
    paymentMethodHints,
    navigationHits,
  };
}

export function initialsFor(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0] ?? '')
    .join('')
    .toLowerCase();
}

export { compactAlnum };
