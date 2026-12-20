import { readFile } from "node:fs/promises";
import nextEnv from "@next/env";
import { ZodError } from "zod";
import { findOwnerId, getDatabase } from "../src/server/database";
import { getPortfolio, importPortfolio } from "../src/server/portfolio-store";
import { readFirestoreSnapshot } from "./read-firestore";

async function main() {
  const [source, ...extra] = process.argv.slice(2);
  if (!source || extra.length) {
    throw new Error("Use npm run db:import -- --firestore or supply a portfolio JSON file.");
  }

  nextEnv.loadEnvConfig(process.cwd());
  const database = getDatabase();

  try {
    const ownerId = await findOwnerId();
    if (!ownerId) {
      throw new Error("Run npm run db:setup to create the owner account first.");
    }
    if (await getPortfolio(ownerId)) {
      throw new Error("The owner already has a snapshot in PostgreSQL. Import requires an empty portfolio.");
    }

    const snapshot: unknown = source === "--firestore"
      ? await readFirestoreSnapshot()
      : JSON.parse(await readFile(source, "utf8"));

    if (!await importPortfolio(ownerId, snapshot)) {
      throw new Error("A portfolio was saved during import. The saved snapshot took precedence.");
    }

    console.log("Imported the portfolio snapshot into PostgreSQL.");
  } finally {
    await database.end();
  }
}

main().catch((error: unknown) => {
  if (error instanceof ZodError || error instanceof SyntaxError) {
    console.error("The import file or Firestore document does not contain a valid portfolio snapshot.");
  } else {
    console.error(error instanceof Error ? error.message : "Portfolio import failed.");
  }

  process.exitCode = 1;
});
