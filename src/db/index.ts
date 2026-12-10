import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

function createPool() {
  return new Pool({
    connectionString: databaseUrl,
    connectionTimeoutMillis: 2000,
    idleTimeoutMillis: 1000,
    max: 1,
  });
}

export const pool = databaseUrl
  ? (globalForDb.__arenaNextJsPostgresqlPool ?? createPool())
  : null;

if (process.env.NODE_ENV !== "production" && pool) {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

// Wrap pool query to handle connection failures gracefully
function getDb() {
  if (!pool) {
    return new Proxy({} as any, {
      get() {
        throw new Error(
          "Database not configured. Please set DATABASE_URL in .env and ensure PostgreSQL is running. " +
          "For development without a database, set NEXT_PUBLIC_ENABLE_DEMO_DATA=true in .env"
        );
      },
    });
  }

  // Wrap the pool's query method to catch connection errors
  const originalQuery = pool.query.bind(pool);
  const wrappedQuery = async (text: string, params?: any[]) => {
    try {
      return await originalQuery(text, params);
    } catch (e: any) {
      if (e.code === "ECONNREFUSED" || e.code === "ENOTFOUND" || e.code === "ETIMEDOUT") {
        throw new Error(
          "Database connection failed. Please ensure PostgreSQL is running on 127.0.0.1:5432 or update DATABASE_URL in .env. " +
          "For development without a database, set NEXT_PUBLIC_ENABLE_DEMO_DATA=true in .env"
        );
      }
      throw e;
    }
  };

  // Create a new pool-like object with the wrapped query method
  const wrappedPool = {
    ...pool,
    query: wrappedQuery,
  };

  return drizzle(wrappedPool as any);
}

export const db = getDb();