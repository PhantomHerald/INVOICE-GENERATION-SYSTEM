import { PrismaClient } from '@prisma/client';
import { isRetryableDbError } from '@/lib/db/connectionError';
import { normalizeDatabaseUrl } from '@/lib/db/normalizeDatabaseUrl';

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function ensureConnected(client: PrismaClient) {
  try {
    await client.$connect();
  } catch {
    /* Neon cold start or transient pool issue — retry loop will backoff */
  }
}

type PrismaBundle = {
  base: PrismaClient;
  extended: ReturnType<PrismaClient['$extends']>;
};

function createPrismaBundle(): PrismaBundle {
  const datasourceUrl = normalizeDatabaseUrl(process.env.DATABASE_URL);
  const base = new PrismaClient(
    datasourceUrl
      ? {
          datasources: {
            db: { url: datasourceUrl },
          },
        }
      : undefined,
  );

  const extended = base.$extends({
    query: {
      async $allOperations({ args, query }) {
        const maxAttempts = 6;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          try {
            return await query(args);
          } catch (error) {
            if (attempt < maxAttempts && isRetryableDbError(error)) {
              // Never $disconnect() the shared singleton — that leaves the engine
              // disconnected for every concurrent request until manual reconnect.
              await ensureConnected(base);
              // Neon suspend wake-up can take 10–20s on first request.
              await sleep(2500 * attempt);
              continue;
            }
            throw error;
          }
        }
      },
    },
  });

  return { base, extended };
}

const globalForPrisma = globalThis as unknown as {
  prismaBundle?: PrismaBundle;
  prismaConnectPromise?: Promise<void>;
};

const bundle = globalForPrisma.prismaBundle ?? createPrismaBundle();
globalForPrisma.prismaBundle = bundle;

// Cast keeps existing `prisma: PrismaClient` helper signatures unchanged.
export const prisma = bundle.extended as unknown as PrismaClient;

if (!globalForPrisma.prismaConnectPromise) {
  globalForPrisma.prismaConnectPromise = ensureConnected(bundle.base);
}
