import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { PortfolioFields } from "../portfolio";

export const portfolioSnapshot = pgTable("portfolio_snapshot", {
  ownerId: text("owner_id").primaryKey(),
  payload: jsonb("payload").$type<PortfolioFields>().notNull(),
  savedAt: timestamp("saved_at", { withTimezone: true }),
});
