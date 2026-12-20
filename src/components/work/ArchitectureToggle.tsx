"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import type { ArchitectureStep } from "@/data/portfolio";

interface ArchitectureToggleProps {
  summary: string;
  happyPath: ArchitectureStep[];
  failureMode: {
    scenario: string;
    steps: ArchitectureStep[];
  };
}

const STATUS_STYLE: Record<ArchitectureStep["status"], string> = {
  healthy: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400",
  degraded: "border-red-500/30 bg-red-500/5 text-red-400",
  mitigated: "border-amber-500/30 bg-amber-500/5 text-amber-400",
};

export function ArchitectureToggle({
  summary,
  happyPath,
  failureMode,
}: ArchitectureToggleProps) {
  const [mode, setMode] = useState<"happy" | "failure">("happy");
  const steps = mode === "happy" ? happyPath : failureMode.steps;

  return (
    <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
        <span className="font-mono text-xs text-zinc-400">SYSTEM FLOW</span>
        <div className="inline-flex rounded-lg border border-zinc-800 bg-[#09090B] p-0.5 font-mono text-xs">
          <button
            type="button"
            onClick={() => setMode("happy")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors ${
              mode === "happy"
                ? "bg-emerald-500/15 text-emerald-400"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Happy Path
          </button>
          <button
            type="button"
            onClick={() => setMode("failure")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors ${
              mode === "failure"
                ? "bg-amber-500/15 text-amber-400"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Failure Mode
          </button>
        </div>
      </div>

      <p className="mt-3 text-sm text-zinc-400">
        {mode === "happy" ? (
          summary
        ) : (
          <span className="inline-flex items-center gap-2 text-amber-300">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>Scenario: {failureMode.scenario}</span>
          </span>
        )}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {steps.map((step, idx) => (
          <div
            key={`${mode}-${step.node}`}
            className="rounded-lg border border-zinc-800 bg-[#09090B] p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-zinc-100">
                0{idx + 1}. {step.node}
              </span>
              <span
                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                  STATUS_STYLE[step.status]
                }`}
              >
                {step.status}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{step.role}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
