import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { CASE_STUDIES } from "@/data/portfolio";
import { ArchitectureToggle } from "@/components/work/ArchitectureToggle";

export function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = CASE_STUDIES.find((s) => s.slug === slug);
  if (!study) return { title: "Case Study Not Found" };
  return {
    title: `${study.title} — Case Study`,
    description: study.summary,
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = CASE_STUDIES.find((s) => s.slug === slug);
  if (!study) notFound();

  return (
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 pb-6">
        <Link
          href="/#work"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition-colors hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Work
        </Link>

        <div className="flex items-center gap-3 font-mono text-xs">
          {study.demoUrl && (
            <Link
              href={study.demoUrl}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-[#111114] px-3 py-1.5 text-zinc-200 hover:border-zinc-700 hover:text-white"
            >
              <span>Live Simulator</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          )}
          {study.repoUrl && (
            <a
              href={study.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-[#111114] px-3 py-1.5 text-zinc-200 hover:border-zinc-700 hover:text-white"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      <header className="mt-8">
        <span className="rounded border border-zinc-800 bg-[#111114] px-2.5 py-0.5 font-mono text-xs text-blue-400">
          {study.category}
        </span>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
          {study.title}
        </h1>
        <p className="mt-3 font-mono text-xs text-zinc-400">
          Role: {study.role} · Timeline: {study.timeline} · Year: {study.year}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {study.stack.map((tech) => (
            <span
              key={tech}
              className="rounded border border-zinc-800 bg-[#111114] px-2 py-0.5 font-mono text-xs text-zinc-300"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* 3-Column Metrics Bar */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {study.metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-zinc-800 bg-[#111114] p-4"
            >
              <span className="font-mono text-xs text-zinc-500">{metric.label}</span>
              <p className="mt-1 font-mono text-2xl font-semibold text-emerald-400">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-zinc-400">{metric.detail}</p>
            </div>
          ))}
        </div>
      </header>

      <div className="mt-12 grid gap-10 lg:grid-cols-[200px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-2 border-l border-zinc-800 pl-4 font-mono text-xs text-zinc-500">
            <p className="text-[11px] tracking-wider text-zinc-400">ON THIS PAGE</p>
            <a href="#context" className="block hover:text-zinc-200">
              01 Context
            </a>
            <a href="#architecture" className="block hover:text-zinc-200">
              02 Architecture
            </a>
            <a href="#tradeoffs" className="block hover:text-zinc-200">
              03 Trade-offs
            </a>
            <a href="#failures" className="block hover:text-zinc-200">
              04 Failure Modes
            </a>
            <a href="#outcomes" className="block hover:text-zinc-200">
              05 Outcomes
            </a>
          </nav>
        </aside>

        <div className="space-y-12">
          <section id="context">
            <h2 className="font-mono text-sm font-semibold text-zinc-100">
              01 / Context &amp; Constraints
            </h2>
            <div className="mt-3 space-y-3 text-base leading-relaxed text-zinc-300">
              {study.context.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>

          <section id="architecture">
            <h2 className="mb-4 font-mono text-sm font-semibold text-zinc-100">
              02 / System Architecture
            </h2>
            <ArchitectureToggle
              summary={study.architecture.summary}
              happyPath={study.architecture.happyPath}
              failureMode={study.architecture.failureMode}
            />
          </section>

          <section id="tradeoffs">
            <h2 className="font-mono text-sm font-semibold text-zinc-100">
              03 / Key Technical Trade-offs
            </h2>
            <div className="mt-4 space-y-4">
              {study.tradeOffs.map((t) => (
                <div
                  key={t.title}
                  className="rounded-xl border border-zinc-800 bg-[#111114] p-4"
                >
                  <h3 className="text-sm font-semibold text-zinc-100">{t.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                    {t.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section id="failures">
            <h2 className="font-mono text-sm font-semibold text-zinc-100">
              04 / Failure Modes &amp; Mitigations
            </h2>
            <div className="mt-4 space-y-3">
              {study.failureModes.map((f) => (
                <div
                  key={f.issue}
                  className="rounded-xl border border-zinc-800 bg-[#111114] p-4"
                >
                  <p className="font-mono text-xs text-amber-400">ISSUE: {f.issue}</p>
                  <p className="mt-1.5 text-sm text-zinc-300">{f.mitigation}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="outcomes">
            <h2 className="font-mono text-sm font-semibold text-zinc-100">
              05 / Measurable Outcomes
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-zinc-300">
              {study.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </article>
  );
}
