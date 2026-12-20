import { NextResponse } from "next/server";

const STARTED_AT = Date.now();

export async function GET() {
  const start = performance.now();
  const uptimeSeconds = Math.floor((Date.now() - STARTED_AT) / 1000);
  const latencyMs = Math.max(1, Math.round(performance.now() - start));

  return NextResponse.json(
    {
      status: "ok",
      service: "platform-portfolio",
      version: "2026.12.1",
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local-dev",
      region: process.env.VERCEL_REGION ?? "local",
      runtime: "nodejs",
      uptimeSeconds,
      latencyMs,
      timestamp: new Date().toISOString(),
      endpoints: {
        health: "/api/health",
        profile: "/api/profile.json",
        llms: "/llms.txt",
      },
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
