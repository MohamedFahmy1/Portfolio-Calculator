import nextEnv from "@next/env";
import { getMigrations } from "better-auth/db/migration";
import { createAuth } from "../src/server/auth";
import { requireServerConfig } from "../src/server/config";
import { findOwnerId, getDatabase } from "../src/server/database";
import { preparePortfolioTable } from "../src/server/portfolio-store";
import { readPassword } from "./password";

async function main() {
  nextEnv.loadEnvConfig(process.cwd());
  const config = requireServerConfig();
  const database = getDatabase();

  try {
    const setupAuth = createAuth(true);
    const migrations = await getMigrations(setupAuth.options);
    await migrations.runMigrations();
    await preparePortfolioTable();

    if (!await findOwnerId()) {
      const password = await readPassword("New owner password", "PORTFOLIO_OWNER_PASSWORD");
      const confirmation = await readPassword("Confirm owner password", "PORTFOLIO_OWNER_PASSWORD");
      if (password !== confirmation || password.length < 10) {
        throw new Error("Use matching passwords with at least 10 characters.");
      }

      await setupAuth.api.signUpEmail({
        body: { email: config.PORTFOLIO_OWNER_EMAIL, name: "Portfolio owner", password },
      });
    }

    console.log("PostgreSQL tables and the owner login are ready.");
  } finally {
    await database.end();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Database setup failed.");
  process.exitCode = 1;
});
