const RETRYABLE_DB_CODES = new Set(['P1001', 'P1002', 'P1017', 'P2024']);

const CONNECTION_MESSAGE_HINTS = [
  "Can't reach database server",
  'Connection timed out',
  'ECONNREFUSED',
  'ETIMEDOUT',
  'socket hang up',
  'Connection reset',
  'server closed the connection',
  'Failed to connect',
  'Engine is not yet connected',
  'Engine has died',
];

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return String(error ?? '');
}

function errorCode(error: unknown): string | null {
  if (typeof error !== 'object' || error === null) return null;
  const record = error as Record<string, unknown>;
  if (typeof record.code === 'string') return record.code;
  if (typeof record.errorCode === 'string') return record.errorCode;
  return null;
}

/** True when a short wait + reconnect may succeed (Neon cold start, transient network). */
export function isRetryableDbError(error: unknown): boolean {
  const code = errorCode(error);
  if (code && RETRYABLE_DB_CODES.has(code)) return true;

  if (typeof error === 'object' && error !== null && 'name' in error) {
    const name = String((error as { name: unknown }).name);
    if (
      name === 'PrismaClientInitializationError' ||
      name === 'PrismaClientKnownRequestError' ||
      name === 'PrismaClientUnknownRequestError'
    ) {
      const msg = errorMessage(error);
      if (CONNECTION_MESSAGE_HINTS.some((hint) => msg.includes(hint))) return true;
    }
  }

  const msg = errorMessage(error);
  return CONNECTION_MESSAGE_HINTS.some((hint) => msg.includes(hint));
}

export function isDbConnectionError(error: unknown): boolean {
  return isRetryableDbError(error);
}
