import { getAuth } from "../../../../server/auth";
import { readServerConfig } from "../../../../server/config";

export function POST(request: Request) {
  const { pathname } = new URL(request.url);
  if (pathname !== "/api/auth/sign-in/email" && pathname !== "/api/auth/sign-out") {
    return new Response(null, { status: 404 });
  }

  if (!readServerConfig()) {
    return new Response(null, { status: 503 });
  }

  return getAuth().handler(request);
}
