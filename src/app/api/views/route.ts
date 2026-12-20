import { NextResponse } from "next/server";

let ephemeralViews = 1;
const VIEW_KEY = "portfolio:views:total";
const COUNTER_API_BASE = "https://api.counterapi.dev/v1/shashwat-sahu-portfolio/views";

function getRedisConfig() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL ?? null;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN ?? null;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

async function callRedis(command: "get" | "incr") {
  const cfg = getRedisConfig();
  if (!cfg) return null;

  const res = await fetch(`${cfg.url}/${command}/${encodeURIComponent(VIEW_KEY)}`, {
    method: command === "incr" ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
    },
    cache: "no-store",
  });

  if (!res.ok) return null;
  const data = (await res.json()) as { result?: number | string | null };
  const parsed = Number(data.result ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

async function callCounterApi(increment: boolean) {
  const endpoint = increment ? `${COUNTER_API_BASE}/up` : COUNTER_API_BASE;
  const res = await fetch(endpoint, {
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { count?: number };
  return typeof data.count === "number" ? data.count : null;
}

export async function GET() {
  try {
    const redisVal = await callRedis("get");
    if (redisVal !== null) {
      return NextResponse.json(
        { views: redisVal, storage: "redis" },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const counterVal = await callCounterApi(false);
    if (counterVal !== null) {
      return NextResponse.json(
        { views: counterVal, storage: "counterapi" },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
  } catch {
    // Fallback to ephemeral counter
  }

  return NextResponse.json(
    { views: ephemeralViews, storage: "ephemeral" },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST() {
  try {
    const redisVal = await callRedis("incr");
    if (redisVal !== null) {
      return NextResponse.json(
        { views: redisVal, storage: "redis" },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const counterVal = await callCounterApi(true);
    if (counterVal !== null) {
      return NextResponse.json(
        { views: counterVal, storage: "counterapi" },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
  } catch {
    // Fallback to ephemeral counter
  }

  ephemeralViews += 1;
  return NextResponse.json(
    { views: ephemeralViews, storage: "ephemeral" },
    { headers: { "Cache-Control": "no-store" } }
  );
}
