import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  return {
    output: "export",
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next" : "dist",
    reactCompiler: true,
    agentRules: false,
    experimental: { agentUpgrade: false },
  };
}
