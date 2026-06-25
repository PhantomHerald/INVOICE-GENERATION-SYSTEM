import { compactAlnum, initialsFor } from './queryParser';

export function scoreTextMatch(
  query: string,
  value: string | null | undefined,
  weights: { exact: number; prefix: number; contains: number; initials: number },
): { score: number; matchedOn?: string } {
  if (!value?.trim()) return { score: 0 };
  const q = query.trim().toLowerCase();
  const v = value.trim();
  const vl = v.toLowerCase();
  const qc = compactAlnum(q);
  const vc = compactAlnum(v);

  if (!q) return { score: 0 };
  if (vl === q || vc === qc) return { score: weights.exact, matchedOn: value };
  if (vl.startsWith(q) || vc.startsWith(qc)) return { score: weights.prefix, matchedOn: value };
  if (vl.includes(q) || vc.includes(qc)) return { score: weights.contains, matchedOn: value };

  const ini = initialsFor(v);
  if (qc.length >= 2 && ini.startsWith(qc)) return { score: weights.initials, matchedOn: value };

  return { score: 0 };
}

export function scoreAmountMatch(queryAmount: number | null, ...amounts: number[]): { score: number; matchedOn?: string } {
  if (queryAmount === null || !Number.isFinite(queryAmount)) return { score: 0 };
  for (const amount of amounts) {
    if (!Number.isFinite(amount)) continue;
    if (Math.abs(amount - queryAmount) < 0.01) return { score: 95, matchedOn: `amount ${amount}` };
    const tolerance = Math.max(1, queryAmount * 0.02);
    if (Math.abs(amount - queryAmount) <= tolerance) return { score: 72, matchedOn: `amount ≈ ${amount}` };
  }
  return { score: 0 };
}

export function bestScore(...candidates: Array<{ score: number; matchedOn?: string }>): { score: number; matchedOn?: string } {
  return candidates.reduce(
    (best, cur) => (cur.score > best.score ? cur : best),
    { score: 0 } as { score: number; matchedOn?: string },
  );
}
