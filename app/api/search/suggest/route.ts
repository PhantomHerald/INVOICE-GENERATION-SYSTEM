import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { globalSearch } from '@/lib/search/globalSearch';
import { getTemporalSuggestions } from '@/lib/search/temporalSuggestions';
import { getCurrentContext } from '@/lib/auth/getCurrentUser';
import { scopeFromContext } from '@/lib/auth/tenantScope';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') ?? '';
  const limitRaw = parseInt(searchParams.get('limit') ?? '20', 10);
  const limit = Number.isFinite(limitRaw) ? limitRaw : 20;
  const ctx = await getCurrentContext();
  if (!ctx) return NextResponse.json({ suggestions: [], total: 0, tookMs: 0 }, { status: 200 });
  const scope = scopeFromContext(ctx);

  try {
    const temporal = getTemporalSuggestions(q, new Date()).map((s, i) => ({
      ...s,
      score: 195 - i,
    }));

    const entity =
      q.trim().length >= 1
        ? await globalSearch(prisma, q, limit, { scope })
        : { suggestions: [], total: 0, tookMs: 0, facets: {} };

    const seen = new Set(temporal.map((s) => s.id));
    const merged = [...temporal, ...entity.suggestions.filter((s) => !seen.has(s.id))].sort(
      (a, b) => (b.score ?? 0) - (a.score ?? 0),
    );

    return NextResponse.json({
      suggestions: merged.slice(0, limit + 6),
      total: merged.length,
      tookMs: entity.tookMs,
      facets: entity.facets,
    });
  } catch (e) {
    console.error('search suggest', e);
    return NextResponse.json({ suggestions: [], total: 0, tookMs: 0 }, { status: 200 });
  }
}
