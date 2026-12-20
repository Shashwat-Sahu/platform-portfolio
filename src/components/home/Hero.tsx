"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Cpu, FileText, Layers, Sparkles } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

type Lens = "recruiter" | "engineer" | "product" | "json";

export function Hero() {
  const [lens, setLens] = useState<Lens>("recruiter");
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const jsonPreview = JSON.stringify(
    {
      name: PROFILE.name,
      role: PROFILE.role,
      targetRoles: PROFILE.targetRoles,
      stack: PROFILE.systemCard.stack.split(" · "),
      infra: PROFILE.systemCard.infra.split(" · "),
      availability: PROFILE.availability,
      endpoints: ["/llms.txt", "/api/profile.json", "/api/health"],
    },
    null,
    2
  );

  return (
    <section className="bg-control-grid border-b border-zinc-800/80">
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px] lg:items-start">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-[#111114] px-3 py-1 font-mono text-xs text-zinc-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>{PROFILE.role.toUpperCase()}</span>
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
              {PROFILE.headline}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400">
              {PROFILE.subheadline}
            </p>

            {/* Lens Switcher */}
            <div className="mt-7 rounded-xl border border-zinc-800 bg-[#111114] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
                <span className="font-mono text-[11px] tracking-wider text-zinc-500">
                  VIEW LENS
                </span>
                <div className="inline-flex rounded-lg border border-zinc-800 bg-[#09090B] p-0.5 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => setLens("recruiter")}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      lens === "recruiter"
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    30s Summary
                  </button>
                  <button
                    type="button"
                    onClick={() => setLens("engineer")}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      lens === "engineer"
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Platform &amp; LLD
                  </button>
                  <button
                    type="button"
                    onClick={() => setLens("product")}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      lens === "product"
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Product &amp; Funnel
                  </button>
                  <button
                    type="button"
                    onClick={() => setLens("json")}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      lens === "json"
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Raw JSON
                  </button>
                </div>
              </div>

              {lens === "recruiter" && (
                <ul className="mt-3 space-y-2 text-sm text-zinc-300">
                  {PROFILE.recruiterHighlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Layers className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {lens === "engineer" && (
                <ul className="mt-3 space-y-2 text-sm text-zinc-300">
                  {PROFILE.engineerHighlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {lens === "product" && (
                <ul className="mt-3 space-y-2 text-sm text-zinc-300">
                  {PROFILE.productHighlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {lens === "json" && (
                <div className="mt-3">
                  <pre className="overflow-x-auto rounded-lg border border-zinc-800/80 bg-[#09090B] p-3 font-mono text-xs leading-relaxed text-zinc-300">
                    {jsonPreview}
                  </pre>
                  <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-zinc-500">
                    <span>AI-ready endpoints enabled</span>
                    <div className="flex gap-3">
                      <a href="/llms.txt" className="text-blue-400 hover:underline">
                        /llms.txt ↗
                      </a>
                      <a href="/api/profile.json" className="text-blue-400 hover:underline">
                        /api/profile.json ↗
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/#work"
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-white"
              >
                <span>View Case Studies</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/resume"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#111114] px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:text-white"
              >
                <FileText className="h-4 w-4 text-zinc-400" />
                <span>Resume / PDF</span>
              </Link>
              <Link
                href="/#connect"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#111114] px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:text-white"
              >
                <span>Connect</span>
              </Link>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#111114] px-3.5 py-2 font-mono text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-zinc-400" />
                    <span>{PROFILE.email}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* System Profile Card */}
          <aside className="rounded-xl border border-zinc-800 bg-[#111114] p-5">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <span className="font-mono text-xs font-medium text-zinc-300">
                SYSTEM PROFILE
              </span>
              <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-400">
                ACTIVE
              </span>
            </div>

            <dl className="mt-4 space-y-3 font-mono text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Focus</dt>
                <dd className="text-right text-zinc-200">{PROFILE.systemCard.focus}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Stack</dt>
                <dd className="text-right text-zinc-200">{PROFILE.systemCard.stack}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Infra</dt>
                <dd className="text-right text-zinc-200">{PROFILE.systemCard.infra}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Scale</dt>
                <dd className="text-right text-zinc-200">{PROFILE.systemCard.commits}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Location</dt>
                <dd className="text-right text-zinc-200">{PROFILE.location}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Education</dt>
                <dd className="text-right text-zinc-200">{PROFILE.systemCard.education}</dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-zinc-800 pt-4">
              <p className="font-mono text-[11px] text-zinc-500">TARGET ROLES</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PROFILE.targetRoles.map((r) => (
                  <span
                    key={r}
                    className="rounded border border-zinc-800 bg-[#09090B] px-2 py-0.5 font-mono text-[11px] text-zinc-300"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
