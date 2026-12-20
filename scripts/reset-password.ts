import nextEnv from "@next/env";
import { hashPassword } from "better-auth/crypto";
import { requireServerConfig } from "../src/server/config";
import { findOwnerId, getDatabase } from "../src/server/database";
import { readPassword } from "./password";

async function main() {
  nextEnv.loadEnvConfig(process.cwd());
  const config = requireServerConfig();
  const database = getDatabase();

  try {
    const ownerId = await findOwnerId();
    if (!ownerId) {
      throw new Error("Run npm run db:setup to create the owner account first.");
    }

    const password = await readPassword("New owner password", "PORTFOLIO_OWNER_PASSWORD");
    if (password.length < 10) {
      throw new Error("Use a password with at least 10 characters.");
    }

    const passwordHash = await hashPassword(password);
    const { rowCount } = await database.query(
      `UPDATE "account"
       SET "password" = $1, "updatedAt" = CURRENT_TIMESTAMP
       WHERE "userId" = $2
         AND "providerId" = 'credential'
         AND "accountId" = $2`,
      [passwordHash, ownerId],
    );

    if (rowCount !== 1) {
      throw new Error("Could not update the owner credential account.");
    }

    console.log(`Updated the password for ${config.PORTFOLIO_OWNER_EMAIL}.`);
  } finally {
    await database.end();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Password reset failed.");
  process.exitCode = 1;
});
