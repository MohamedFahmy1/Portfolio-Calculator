"use client";

import dynamic from "next/dynamic";

// Firebase Auth uses the browser's persisted session.
const PortfolioCalculator = dynamic(() => import("../App"), { ssr: false });

export default function Home() {
  return <PortfolioCalculator />;
}
