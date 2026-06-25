import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { globalSearch } from '@/lib/search/globalSearch';
import { getTemporalSuggestions } from '@/lib/search/temporalSuggestions';
import { getCurrentContext } from '@/lib/auth/getCurrentUser';
import { scopeFromContext } from '@/lib/auth/tenantScope';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') ?? searchParams.get('query') ?? '';
  const limitRaw = parseInt(searchParams.get('limit') ?? '40', 10);
  const limit = Number.isFinite(limitRaw) ? limitRaw : 40;
  const kind = searchParams.get('kind');

  const ctx = await getCurrentContext();
  if (!ctx) {
    return NextResponse.json({ query: q, suggestions: [], total: 0, tookMs: 0, facets: {} });
  }
  const scope = scopeFromContext(ctx);

  const fromRaw = searchParams.get('from');
  const toRaw = searchParams.get('to');
  const from = fromRaw ? new Date(`${fromRaw}T00:00:00`) : undefined;
  const to = toRaw ? new Date(`${toRaw}T23:59:59.999`) : undefined;

  try {
    const temporal = getTemporalSuggestions(q, new Date()).map((s, i) => ({
      ...s,
      score: 190 - i,
    }));

    const entity =
      q.trim().length >= 1
        ? await globalSearch(prisma, q, limit, {
            scope,
            from: from && !Number.isNaN(from.getTime()) ? from : undefined,
            to: to && !Number.isNaN(to.getTime()) ? to : undefined,
            kinds: kind ? [kind as never] : undefined,
          })
        : { query: q, suggestions: [], total: 0, tookMs: 0, facets: {} };

    const seen = new Set(temporal.map((s) => s.id));
    const merged = [...temporal, ...entity.suggestions.filter((s) => !seen.has(s.id))].sort(
      (a, b) => (b.score ?? 0) - (a.score ?? 0),
    );

    return NextResponse.json({
      query: q,
      tookMs: entity.tookMs,
      total: merged.length,
      facets: entity.facets,
      suggestions: merged.slice(0, limit + 8),
    });
  } catch (e) {
    console.error('search', e);
    return NextResponse.json({ query: q, suggestions: [], total: 0, tookMs: 0, facets: {} });
  }
}
