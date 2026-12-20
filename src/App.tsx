"use client";

import type { PortfolioSnapshot } from "./portfolio";
import { AuthScreen } from "./components/auth-screen";
import { PortfolioView } from "./components/portfolio/portfolio-view";

type AppProps = {
  signedIn: boolean;
  snapshot: PortfolioSnapshot | null;
};

export default function App({ signedIn, snapshot }: AppProps) {
  return signedIn ? <PortfolioView snapshot={snapshot} /> : <AuthScreen />;
}

