"use client";

import { useState } from "react";
import Link from "next/link";
import { Briefcase, Check, Code2, Copy, FileText, Mail, Phone } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

export function ConnectSection() {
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

  return (
    <section id="connect" className="mx-auto max-w-5xl px-4 pt-16 sm:px-6">
      <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <span className="font-mono text-xs tracking-wider text-emerald-400">
              04 / CONNECT &amp; NEXT ROLE
            </span>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50">
              Let&apos;s build reliable systems and product platforms together.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Based in {PROFILE.location}. Open to Software Engineer 2 / Senior Full-Stack &amp;
              Platform Engineering roles. Reach out directly via email, LinkedIn, or GitHub.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-white"
            >
              <Mail className="h-4 w-4" />
              Email Me
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2 font-mono text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied Email</span>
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

        <div className="mt-6 grid gap-3 border-t border-zinc-800/80 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            <span className="inline-flex items-center gap-2">
              <Code2 className="h-4 w-4 text-zinc-400" />
              GitHub
            </span>
            <span className="text-zinc-500">↗</span>
          </a>

          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            <span className="inline-flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-blue-400" />
              LinkedIn
            </span>
            <span className="text-zinc-500">↗</span>
          </a>

          <a
            href="tel:+917007599585"
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            <span className="inline-flex items-center gap-2">
              <Phone className="h-4 w-4 text-emerald-400" />
              +91-7007599585
            </span>
            <span className="text-zinc-500">Call</span>
          </a>

          <Link
            href="/resume"
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            <span className="inline-flex items-center gap-2">
              <FileText className="h-4 w-4 text-amber-400" />
              Web Resume / PDF
            </span>
            <span className="text-zinc-500">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
