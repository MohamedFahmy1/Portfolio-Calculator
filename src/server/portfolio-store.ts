import { z } from "zod";
import type { PortfolioFields, PortfolioSnapshot } from "../portfolio";
import { sanitizePortfolio } from "../portfolio";
import { getDatabase } from "./database";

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
  saved_at: Date | null;
};

function toSnapshot(row: SnapshotRow): PortfolioSnapshot {
  return {
    values: portfolioFieldsSchema.parse(row.payload),
    updatedAt: row.saved_at?.toISOString() ?? null,
  };
}

export async function preparePortfolioTable() {
  await getDatabase().query(`
    CREATE TABLE IF NOT EXISTS portfolio_snapshot (
      owner_id text PRIMARY KEY REFERENCES "user" (id),
      payload jsonb NOT NULL,
      saved_at timestamptz
    )
  `);
}

export async function getPortfolio(ownerId: string) {
  const { rows: [row] } = await getDatabase().query<SnapshotRow>(
    "SELECT payload, saved_at FROM portfolio_snapshot WHERE owner_id = $1",
    [ownerId],
  );
  return row ? toSnapshot(row) : null;
}

export async function savePortfolio(ownerId: string, values: PortfolioFields) {
  const { rows: [row] } = await getDatabase().query<SnapshotRow>(
    `INSERT INTO portfolio_snapshot (owner_id, payload, saved_at)
     VALUES ($1, $2::jsonb, CURRENT_TIMESTAMP)
     ON CONFLICT (owner_id) DO UPDATE
     SET payload = EXCLUDED.payload, saved_at = EXCLUDED.saved_at
     RETURNING payload, saved_at`,
    [ownerId, JSON.stringify(values)],
  );
  return toSnapshot(row);
}

export async function importPortfolio(ownerId: string, input: unknown) {
  const { values, updatedAt } = importSchema.parse(input);
  const { rowCount } = await getDatabase().query(
    `INSERT INTO portfolio_snapshot (owner_id, payload, saved_at)
     VALUES ($1, $2::jsonb, $3)
     ON CONFLICT (owner_id) DO NOTHING`,
    [ownerId, JSON.stringify(sanitizePortfolio(values)), updatedAt ?? null],
  );
  return rowCount === 1;
}
