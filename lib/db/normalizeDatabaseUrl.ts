/** Ensure Neon / serverless Postgres URLs have sane timeouts for cold starts. */
export function normalizeDatabaseUrl(url?: string): string | undefined {
  if (!url) return url;

  try {
    const parsed = new URL(url);
    if (!parsed.searchParams.has('connect_timeout')) {
      parsed.searchParams.set('connect_timeout', '30');
    }
    if (!parsed.searchParams.has('pool_timeout')) {
      parsed.searchParams.set('pool_timeout', '30');
    }
    if (!parsed.searchParams.has('sslmode')) {
      parsed.searchParams.set('sslmode', 'require');
    }
    return parsed.toString();
  } catch {
    return url;
  }
}
