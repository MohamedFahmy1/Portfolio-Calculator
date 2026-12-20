import { betterAuth } from "better-auth";
import { requireServerConfig } from "./config";
import { getDatabase } from "./database";

export function createAuth(allowOwnerSetup = false) {
  const config = requireServerConfig();

  return betterAuth({
    appName: "Portfolio Calculator",
    database: getDatabase(),
    baseURL: config.BETTER_AUTH_URL,
    secret: config.BETTER_AUTH_SECRET,
    emailAndPassword: {
      enabled: true,
      disableSignUp: !allowOwnerSetup,
      minPasswordLength: 12,
    },
    rateLimit: {
      enabled: true,
      storage: "database",
    },
    telemetry: { enabled: false },
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  return (auth ??= createAuth());
}
