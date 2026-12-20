"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, CheckCircle2, Moon, Sun, Terminal, X } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

interface HealthPayload {
  status: string;
  service: string;
  version: string;
  commit: string;
  region: string;
  runtime: string;
  uptimeSeconds: number;
  latencyMs: number;
  timestamp: string;
  endpoints: {
    health: string;
    profile: string;
    llms: string;
  };
}

export function Topbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [clientRtt, setClientRtt] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchHealth = async () => {
    setLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        const data: HealthPayload = await res.json();
        setHealth(data);
        setClientRtt(Math.max(1, Math.round(performance.now() - t0)));
      }
    } catch {
      // Keep previous state on transient failure
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const saved = localStorage.getItem("theme");
    if (saved === "light") {
      document.documentElement.classList.add("light");
      Promise.resolve().then(() => {
        if (active) setTheme("light");
      });
    }
    const t0 = performance.now();
    fetch("/api/health", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HealthPayload | null) => {
        if (!active || !data) return;
        setHealth(data);
        setClientRtt(Math.max(1, Math.round(performance.now() - t0)));
      })
      .catch(() => {
        // Keep initial state on transient failure
      });
    return () => {
      active = false;
    };
  }, []);

  const openInspector = () => {
    setDrawerOpen(true);
    fetchHealth();
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("light", next === "light");
    localStorage.setItem("theme", next);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090B]/85 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="flex items-center gap-2 font-mono text-sm font-medium text-zinc-100 transition-colors hover:text-white"
            >
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              <span>{PROFILE.handle}</span>
            </Link>
            <nav className="hidden items-center gap-5 text-sm text-zinc-400 sm:flex">
              <Link href="/#work" className="transition-colors hover:text-zinc-100">
                Work
              </Link>
              <Link href="/#capabilities" className="transition-colors hover:text-zinc-100">
                Capabilities
              </Link>
              <Link href="/notes" className="transition-colors hover:text-zinc-100">
                Notes
              </Link>
              <Link href="/resume" className="transition-colors hover:text-zinc-100">
                Resume
              </Link>
              <Link href="/#connect" className="transition-colors hover:text-zinc-100">
                Connect
              </Link>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-zinc-100"
              >
                GitHub
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-md border border-zinc-800 bg-zinc-900/70 p-1.5 text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={openInspector}
              className="flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900/70 px-2.5 py-1 font-mono text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
              title="Inspect live /api/health telemetry"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span>200 OK</span>
              <span className="text-zinc-500">·</span>
              <span className="text-zinc-400">
                {clientRtt !== null ? `${clientRtt}ms` : "—"}
              </span>
              <span className="hidden text-zinc-500 sm:inline">·</span>
              <span className="hidden text-zinc-400 sm:inline">
                {health?.region ?? "local"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col border-l border-zinc-800 bg-[#09090B] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-emerald-500" />
                <h2 className="font-mono text-sm font-semibold text-zinc-100">
                  System Telemetry Inspector
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
                aria-label="Close telemetry drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-5 overflow-y-auto">
              <div className="rounded-lg border border-zinc-800 bg-[#111114] p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-zinc-400">ENDPOINT</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Healthy
                  </span>
                </div>
                <p className="mt-1 font-mono text-sm text-zinc-100">GET /api/health</p>
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-zinc-800/80 pt-3 font-mono text-xs">
                  <div>
                    <span className="text-zinc-500">Client RTT</span>
                    <p className="text-zinc-200">{clientRtt ?? "—"} ms</p>
                  </div>
                  <div>
                    <span className="text-zinc-500">Region</span>
                    <p className="text-zinc-200">{health?.region ?? "local"}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500">Commit</span>
                    <p className="text-zinc-200">{health?.commit ?? "local-dev"}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500">Uptime</span>
                    <p className="text-zinc-200">{health?.uptimeSeconds ?? 0}s</p>
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-xs text-zinc-400">RAW PAYLOAD</span>
                  <button
                    type="button"
                    onClick={fetchHealth}
                    disabled={loading}
                    className="font-mono text-xs text-blue-400 hover:text-blue-300 disabled:opacity-50"
                  >
                    {loading ? "Refreshing..." : "Re-ping"}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-[#111114] p-3 font-mono text-xs leading-relaxed text-zinc-300">
                  {health ? JSON.stringify(health, null, 2) : "Loading..."}
                </pre>
              </div>

              <div className="rounded-lg border border-zinc-800 bg-[#111114] p-4">
                <div className="flex items-center gap-2 font-mono text-xs text-zinc-300">
                  <Terminal className="h-3.5 w-3.5 text-blue-400" />
                  <span>Machine-Readable Endpoints</span>
                </div>
                <div className="mt-3 space-y-2 font-mono text-xs">
                  <a
                    href="/llms.txt"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded border border-zinc-800/80 px-2.5 py-1.5 text-zinc-300 hover:border-zinc-700 hover:text-white"
                  >
                    <span>/llms.txt</span>
                    <span className="text-zinc-500">AI Evaluator Summary ↗</span>
                  </a>
                  <a
                    href="/api/profile.json"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded border border-zinc-800/80 px-2.5 py-1.5 text-zinc-300 hover:border-zinc-700 hover:text-white"
                  >
                    <span>/api/profile.json</span>
                    <span className="text-zinc-500">Structured JSON ↗</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
