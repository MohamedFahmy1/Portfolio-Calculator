import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import type { PortfolioFields, PortfolioSnapshot } from "../portfolio";
import { sanitizePortfolio } from "../portfolio";
import { getDb } from "./database";
import { portfolioSnapshot } from "./schema";

const cashEntrySchema = z.object({
  id: z.string(),
  note: z.string(),
  amount: z.string(),
});

export const portfolioFieldsSchema = z.object({
  usdAmount: z.string(),
  usdRate: z.string(),
  goldGrams: z.string(),
  goldPricePerGram: z.string(),
  stocksValue: z.string(),
  cashEntries: z.array(cashEntrySchema),
  bankCertificates: z.string(),
});

const importSchema = z.object({
  values: portfolioFieldsSchema
    .partial()
    .extend({
      cash: z.string().optional(),
      cashEntries: z.array(cashEntrySchema.partial()).optional(),
    })
    .refine((fields) => Object.keys(fields).length > 0),
  updatedAt: z.iso.datetime({ offset: true }).nullish(),
});

type SnapshotRow = {
  payload: PortfolioFields;
  savedAt: Date | null;
};

function toSnapshot(row: SnapshotRow): PortfolioSnapshot {
  return {
    values: portfolioFieldsSchema.parse(row.payload),
    updatedAt: row.savedAt?.toISOString() ?? null,
  };
}

export async function preparePortfolioTable() {
  await getDb().execute(sql`
    CREATE TABLE IF NOT EXISTS portfolio_snapshot (
      owner_id text PRIMARY KEY REFERENCES "user" (id),
      payload jsonb NOT NULL,
      saved_at timestamptz
    )
  `);
}

export async function getPortfolio(ownerId: string) {
  const [row] = await getDb()
    .select({ payload: portfolioSnapshot.payload, savedAt: portfolioSnapshot.savedAt })
    .from(portfolioSnapshot)
    .where(eq(portfolioSnapshot.ownerId, ownerId));
  return row ? toSnapshot(row) : null;
}

export async function savePortfolio(ownerId: string, values: PortfolioFields) {
  const [row] = await getDb()
    .insert(portfolioSnapshot)
    .values({ ownerId, payload: values, savedAt: new Date() })
    .onConflictDoUpdate({
      target: portfolioSnapshot.ownerId,
      set: { payload: values, savedAt: new Date() },
    })
    .returning({ payload: portfolioSnapshot.payload, savedAt: portfolioSnapshot.savedAt });
  return toSnapshot(row);
}

export async function importPortfolio(ownerId: string, input: unknown) {
  const { values, updatedAt } = importSchema.parse(input);
  const rows = await getDb()
    .insert(portfolioSnapshot)
    .values({
      ownerId,
      payload: sanitizePortfolio(values),
      savedAt: updatedAt ? new Date(updatedAt) : null,
    })
    .onConflictDoNothing()
    .returning();
  return rows.length === 1;
}
