import Link from "next/link";
import { PROFILE } from "@/data/portfolio";
import { ViewCounter } from "@/components/layout/ViewCounter";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-zinc-800/80 bg-[#09090B] print:hidden">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-3 font-mono">
          <span className="inline-flex items-center gap-1.5 text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {PROFILE.handle}
          </span>
          <span>·</span>
          <Link href="/llms.txt" className="hover:text-zinc-300">
            /llms.txt
          </Link>
          <span>·</span>
          <Link href="/api/profile.json" className="hover:text-zinc-300">
            /api/profile.json
          </Link>
          <span>·</span>
          <Link href="/api/health" className="hover:text-zinc-300">
            /api/health
          </Link>
          <span>·</span>
          <ViewCounter />
        </div>

        <div className="flex items-center gap-4 font-mono">
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="hover:text-zinc-200"
          >
            GitHub
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className="hover:text-zinc-200"
          >
            LinkedIn
          </a>
          <a href={`mailto:${PROFILE.email}`} className="hover:text-zinc-200">
            {PROFILE.email}
          </a>
        </div>
      </div>
    </footer>
  );
}
