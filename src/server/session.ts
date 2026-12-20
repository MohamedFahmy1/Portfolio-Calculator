import "server-only";

import { headers } from "next/headers";
import { getAuth } from "./auth";
import { requireOwnerEmail } from "./config";

export async function getOwnerSession() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  return session?.user.email === requireOwnerEmail() ? session : null;
}
