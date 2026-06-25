export type SearchSuggestionKind =
  | 'invoice'
  | 'payment'
  | 'receipt'
  | 'client'
  | 'service'
  | 'task'
  | 'keyword'
  | 'date'
  | 'period';

export type SearchSuggestion = {
  id: string;
  kind: SearchSuggestionKind;
  label: string;
  subLabel?: string;
  href: string;
  badge?: string;
  score?: number;
  matchedOn?: string;
};

export type GlobalSearchResponse = {
  query: string;
  tookMs: number;
  total: number;
  suggestions: SearchSuggestion[];
  facets: Partial<Record<SearchSuggestionKind, number>>;
};

export const SEARCH_SECTION_ORDER: SearchSuggestionKind[] = [
  'date',
  'period',
  'keyword',
  'invoice',
  'payment',
  'receipt',
  'client',
  'service',
  'task',
];

export const SEARCH_SECTION_LABELS: Record<SearchSuggestionKind, string> = {
  date: 'Dates',
  period: 'Date ranges',
  keyword: 'Quick actions',
  invoice: 'Invoices',
  payment: 'Payments',
  receipt: 'Receipts',
  client: 'Clients',
  service: 'Services',
  task: 'Tasks',
};

export function groupSearchSuggestions(suggestions: SearchSuggestion[]) {
  const groups = new Map<SearchSuggestionKind, SearchSuggestion[]>();
  for (const s of suggestions) {
    const list = groups.get(s.kind) ?? [];
    list.push(s);
    groups.set(s.kind, list);
  }
  return SEARCH_SECTION_ORDER.filter((kind) => groups.has(kind)).map((kind) => ({
    kind,
    label: SEARCH_SECTION_LABELS[kind],
    items: groups.get(kind)!,
  }));
}
