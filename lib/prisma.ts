import { PrismaClient } from '@prisma/client';

/** Neon / serverless Postgres can be asleep; these codes mean retry may succeed. */
const RETRYABLE_DB_CODES = new Set(['P1001', 'P1002', 'P1017']);

function isRetryableDbError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    RETRYABLE_DB_CODES.has(String((error as { code: unknown }).code))
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createPrismaClient() {
  const client = new PrismaClient();

  return client.$extends({
    query: {
      async $allOperations({ args, query }) {
        const maxAttempts = 4;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          try {
            return await query(args);
          } catch (error) {
            if (attempt < maxAttempts && isRetryableDbError(error)) {
              // Back off while Neon wakes from suspend (often 10–15s on first connect).
              await sleep(1500 * attempt);
              continue;
            }
            throw error;
          }
        }
      },
    },
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createPrismaClient>;
};

const prismaClient = globalForPrisma.prisma ?? createPrismaClient();

// Cast keeps existing `prisma: PrismaClient` helper signatures unchanged.
export const prisma = prismaClient as unknown as PrismaClient;

globalForPrisma.prisma = prismaClient;
