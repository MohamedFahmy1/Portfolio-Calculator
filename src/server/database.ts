import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { requireDatabaseUrl, requireOwnerEmail } from "./config";
import * as schema from "./schema";

let pool: Pool | undefined;

export function getDatabase() {
  if (!pool) {
    pool = new Pool({
      connectionString: requireDatabaseUrl(),
      max: 3,
      idleTimeoutMillis: 5000,
      connectionTimeoutMillis: 10000,
    });
    pool.on("error", () => console.error("An idle PostgreSQL connection closed unexpectedly."));
  }

  return pool;
}

let db: ReturnType<typeof drizzle<typeof schema>> | undefined;

export function getDb() {
  return (db ??= drizzle(getDatabase(), { schema }));
}

export async function findOwnerId() {
  const { rows: [owner] } = await getDatabase().query<{ id: string }>(
    'SELECT id FROM "user" WHERE email = $1',
    [requireOwnerEmail()],
  );
  return owner?.id ?? null;
}
