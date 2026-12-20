import { readServerConfig } from "../server/config";
import { getPortfolio } from "../server/portfolio-store";
import { getOwnerSession } from "../server/session";
import PortfolioClient from "./portfolio-client";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (!readServerConfig()) {
    return (
      <main className="app-shell auth-shell">
        <p className="status-chip status-chip--neutral">Configure PostgreSQL and the owner login to continue.</p>
      </main>
    );
  }

  const portfolio = await getOwnerSession()
    .then(async (session) => ({
      signedIn: session !== null,
      snapshot: session ? await getPortfolio(session.user.id) : null,
    }))
    .catch(() => {
      console.error("Could not load the portfolio page.");
      return null;
    });

  if (!portfolio) {
    return (
      <main className="app-shell auth-shell">
        <p className="status-chip status-chip--error" role="alert">The portfolio is temporarily unavailable.</p>
      </main>
    );
  }

  return <PortfolioClient {...portfolio} />;
}
