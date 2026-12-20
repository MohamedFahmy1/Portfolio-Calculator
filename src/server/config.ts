import { z } from "zod";

const databaseUrl = z.url({ protocol: /^postgres(?:ql)?$/ });
const ownerEmail = z.string().trim().toLowerCase().pipe(z.email());

const serverConfig = z.object({
  DATABASE_URL: databaseUrl,
  BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }).transform((url) => new URL(url).origin),
  BETTER_AUTH_SECRET: z.string().min(32),
  PORTFOLIO_OWNER_EMAIL: ownerEmail,
});

export function readServerConfig() {
  const result = serverConfig.safeParse(process.env);
  return result.success ? result.data : null;
}

export function requireServerConfig() {
  const config = readServerConfig();
  if (!config) {
    throw new Error("Configure DATABASE_URL, BETTER_AUTH_URL, BETTER_AUTH_SECRET, and PORTFOLIO_OWNER_EMAIL.");
  }
  return config;
}

export function requireDatabaseUrl() {
  const result = databaseUrl.safeParse(process.env.DATABASE_URL);
  if (!result.success) {
    throw new Error("Configure DATABASE_URL with the PostgreSQL connection string.");
  }
  return result.data;
}

export function requireOwnerEmail() {
  const result = ownerEmail.safeParse(process.env.PORTFOLIO_OWNER_EMAIL);
  if (!result.success) {
    throw new Error("Configure PORTFOLIO_OWNER_EMAIL with the owner email address.");
  }
  return result.data;
}
