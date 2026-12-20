import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const config = {
  dialect: "postgresql",
  schema: "./src/server/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
};

export default config;
