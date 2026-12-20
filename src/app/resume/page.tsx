"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

const SKILL_GROUPS = [
  { label: "Languages", value: "C#, JavaScript, TypeScript, Python, SQL" },
  {
    label: "Backend & Frameworks",
    value: "Node.js, NestJS, .NET Core, REST APIs, Microservices, Kafka, WebSockets",
  },
  {
    label: "Security & Auth",
    value: "OAuth 2.0, Ory Hydra, Okta, JWT, Identity & Access Control",
  },
  {
    label: "Architecture",
    value: "Distributed Systems, Event-Driven Architecture, Caching Strategies, Load Testing",
  },
  { label: "Data & Caching", value: "PostgreSQL, MongoDB, Redis" },
  {
    label: "Cloud, DevOps & Obs",
    value: "AWS, Azure, Docker, Kubernetes, Istio, CI/CD, Datadog, PagerDuty, Git, GitHub",
  },
  { label: "Frontend & Other", value: "React.js, Next.js, Apache Airflow, WebRTC" },
];

export default function ResumePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 print:max-w-none print:px-0 print:py-0">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-3.5 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-white"
        >
          <Printer className="h-3.5 w-3.5" />
          Print / Save 1-Page PDF
        </button>
      </div>

      <article className="rounded-xl border border-zinc-800 bg-[#111114] p-6 sm:p-10 print:rounded-none print:border-none print:bg-white print:p-0 print:text-[10.5px] print:leading-[1.35] print:text-black">
        <header className="border-b border-zinc-800 pb-5 print:border-zinc-300 print:pb-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-50 print:text-xl print:text-black">
            {PROFILE.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-zinc-300 print:mt-0.5 print:text-[10.5px] print:text-zinc-800">
            Software Engineer | Node.js, C#/.NET Core, Python, TypeScript, Redis, Microservices
          </p>
          <p className="mt-2 font-mono text-xs text-zinc-400 print:mt-0.5 print:text-[10px] print:text-zinc-600">
            {PROFILE.location} · {PROFILE.email} ·{" "}
            <a href={PROFILE.github} className="underline">
              github.com/Shashwat-Sahu
            </a>{" "}
            ·{" "}
            <a href={PROFILE.linkedin} className="underline">
              linkedin.com/in/contactshashwatsahu
            </a>{" "}
            ·{" "}
            <a href="https://shashwat-sahu.vercel.app" className="underline">
              shashwat-sahu.vercel.app
            </a>
          </p>
        </header>

        <section className="mt-6 print:mt-2.5">
          <h2 className="font-mono text-xs font-semibold tracking-wider text-zinc-400 print:text-[10px] print:text-zinc-700">
            SUMMARY
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300 print:mt-1 print:text-[10.5px] print:leading-[1.35] print:text-zinc-800">
            Backend &amp; Platform Full-Stack Engineer (3+ years) building microservices, bounded
            caching, self-serve internal platforms, and OAuth 2.0/JWT access control in Node.js,
            C#/.NET Core, Python, TypeScript, and Redis. Led IPO-readiness for owned services (p99
            latency from 2–4s to 300ms, 60% fewer errors) and shipped self-serve pricing and
            routing platforms validated by a 1M+ request zero-mismatch shadow run.
          </p>
        </section>

        <section className="mt-7 print:mt-3">
          <h2 className="font-mono text-xs font-semibold tracking-wider text-zinc-400 print:text-[10px] print:text-zinc-700">
            EXPERIENCE
          </h2>

          <div className="mt-3 space-y-5 text-sm text-zinc-300 print:mt-1.5 print:space-y-2.5 print:text-[10.5px] print:leading-[1.32] print:text-zinc-800">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold text-zinc-100 print:text-[11px] print:text-black">
                  Ethos Life Technologies · Software Engineer 2
                </h3>
                <span className="font-mono text-xs text-zinc-500 print:text-[10px]">
                  Sep 2024 – Present
                </span>
              </div>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 print:mt-1 print:space-y-0.5 print:pl-4">
                <li>
                  Led IPO-readiness for owned services (Product Config and Product Routing): cut
                  heaviest API p99 latency from 2–4s to 300ms, reduced errors by 60%, and ran load
                  tests scaling microservices (2→10 pods) and main app (18→108 pods).
                </li>
                <li>
                  Built self-serve rate and routing configuration platforms (engine plus two admin
                  services) eliminating 10–15 monthly engineering deploys; validated with a 7-day
                  live-traffic shadow run (zero mismatches across 1M+ requests).
                </li>
                <li>
                  Migrated quote calculation for four insurance products into a shared quoting
                  engine with bounded local LRU caching, cutting latency and eliminating OOMs.
                </li>
                <li>
                  Implemented JWT-based identity and PII access control (Node.js/Python SDKs),
                  gating 100+ ungated call sites and securing 30+ Airflow DAGs with Ory Hydra OAuth
                  2.0.
                </li>
                <li>
                  Migrated core eligibility from the monolith in one day (1,500+ reqs/day) with
                  fallback routing, and migrated document generation into an async worker service
                  with single-use hashed delivery links.
                </li>
                <li>
                  Delivered consumer funnel launches (California IUL + Choice bundle solo,
                  Protective Spirit AAA funnel, WA secondary addressee) and audited 5,000+ Datadog
                  monitors for on-call coverage.
                </li>
              </ul>
            </div>

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold text-zinc-100 print:text-[11px] print:text-black">
                  Wells Fargo · Software Developer
                </h3>
                <span className="font-mono text-xs text-zinc-500 print:text-[10px]">
                  Aug 2023 – Sep 2024
                </span>
              </div>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 print:mt-1 print:space-y-0.5 print:pl-4">
                <li>
                  Developed a real-time market data streaming service with .NET Core and SignalR on
                  an internal market-data grid.
                </li>
                <li>
                  Delivered an authorization-based admin portal for 100,000+ parameters (50%
                  faster, 100+ users) and automated report comparison across 200+ indicators.
                </li>
                <li>
                  Raised automated C# test coverage from 40% to 60% across a 125,000+ line codebase.
                </li>
              </ul>
            </div>

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold text-zinc-100 print:text-[11px] print:text-black">
                  Wells Fargo · Software Engineering Intern
                </h3>
                <span className="font-mono text-xs text-zinc-500 print:text-[10px]">
                  May 2022 – Jul 2022
                </span>
              </div>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 print:mt-1 print:space-y-0.5 print:pl-4">
                <li>
                  Built a buy/sell/hold recommendation mechanism over 10+ indicators and managed data
                  sourcing for 100+ stocks, auth, and deployment.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="mt-7 print:mt-2.5">
          <h2 className="font-mono text-xs font-semibold tracking-wider text-zinc-400 print:text-[10px] print:text-zinc-700">
            SKILLS
          </h2>
          <dl className="mt-2.5 space-y-1.5 text-sm print:mt-1 print:space-y-0.5 print:text-[10px]">
            {SKILL_GROUPS.map((g) => (
              <div key={g.label} className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <dt className="min-w-[175px] font-mono text-xs font-semibold text-zinc-200 print:min-w-[140px] print:text-[10px] print:text-black">
                  {g.label}:
                </dt>
                <dd className="text-zinc-300 print:text-zinc-800">{g.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-7 print:mt-2.5">
          <h2 className="font-mono text-xs font-semibold tracking-wider text-zinc-400 print:text-[10px] print:text-zinc-700">
            EDUCATION &amp; PROJECTS
          </h2>
          <p className="mt-2 text-sm text-zinc-300 print:mt-1 print:text-[10.5px] print:text-zinc-800">
            <strong className="text-zinc-100 print:text-black">
              B.Tech, Information Technology
            </strong>{" "}
            · National Institute of Technology, Kurukshetra (2019–2023) · CGPA: 9.40
          </p>
          <p className="mt-1.5 text-sm text-zinc-300 print:mt-0.5 print:text-[10.5px] print:text-zinc-800">
            <strong className="text-zinc-100 print:text-black">
              Video Conferencing App (WebRTC)
            </strong>{" "}
            · Full-stack React, Node.js, MongoDB, WebSockets app with screen sharing, recording, and
            live transcripts (10 concurrent participants).
          </p>
        </section>
      </article>
    </div>
  );
}
