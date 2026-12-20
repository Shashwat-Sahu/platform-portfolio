import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CaseStudy } from "@/data/portfolio";

export function CaseStudyCard({ study }: { study: CaseStudy }) {
  return (
    <article className="group rounded-xl border border-zinc-800 bg-[#111114] p-5 transition-colors hover:border-zinc-700 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded border border-zinc-800 bg-[#09090B] px-2 py-0.5 font-mono text-[11px] text-blue-400">
          {study.category}
        </span>
        <span className="font-mono text-xs text-zinc-500">
          {study.year} · {study.role}
        </span>
      </div>

      <h3 className="mt-3 text-lg font-semibold text-zinc-100 transition-colors group-hover:text-white">
        <Link href={`/work/${study.slug}`} className="focus:outline-none">
          {study.title}
        </Link>
      </h3>

      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{study.summary}</p>

      {/* Inline Architecture Pipeline Flow */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-lg border border-zinc-800/80 bg-[#09090B] px-3 py-2 font-mono text-xs text-zinc-300">
        {study.pipeline.map((node, idx) => (
          <span key={node} className="inline-flex items-center gap-1.5">
            <span className="rounded bg-zinc-900 px-2 py-0.5 text-zinc-200">{node}</span>
            {idx < study.pipeline.length - 1 && (
              <span className="text-zinc-600" aria-hidden="true">
                →
              </span>
            )}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800/80 pt-4">
        <div className="flex flex-wrap gap-2">
          {study.metrics.map((m) => (
            <span
              key={m.label}
              className="rounded border border-zinc-800 bg-[#09090B] px-2.5 py-1 font-mono text-xs text-zinc-300"
            >
              <span className="text-zinc-500">{m.label}: </span>
              <span className="font-medium text-emerald-400">{m.value}</span>
            </span>
          ))}
        </div>

        <Link
          href={`/work/${study.slug}`}
          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-zinc-200 transition-colors hover:text-blue-400"
        >
          <span>Read Case Study</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
