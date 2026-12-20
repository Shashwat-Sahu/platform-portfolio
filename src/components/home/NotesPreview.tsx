import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ENGINEERING_NOTES } from "@/data/portfolio";

const TAG_COLORS: Record<string, string> = {
  POSTMORTEM: "text-red-400 border-red-500/30 bg-red-500/10",
  RFC: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  GUIDE: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
};

export function NotesPreview() {
  return (
    <section className="mx-auto max-w-5xl px-4 pt-16 sm:px-6">
      <div className="mb-6 flex items-baseline justify-between">
        <h2 className="font-mono text-xs tracking-wider text-zinc-400">
          03 / ENGINEERING NOTES (RFCS &amp; POSTMORTEMS)
        </h2>
        <Link
          href="/notes"
          className="inline-flex items-center gap-1 font-mono text-xs text-zinc-400 transition-colors hover:text-zinc-100"
        >
          <span>All Notes</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="divide-y divide-zinc-800/80 rounded-xl border border-zinc-800 bg-[#111114]">
        {ENGINEERING_NOTES.map((note) => (
          <Link
            key={note.slug}
            href={`/notes/${note.slug}`}
            className="flex flex-col gap-2 p-4 transition-colors hover:bg-zinc-900/50 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-zinc-500">{note.date}</span>
              <span
                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${
                  TAG_COLORS[note.tag] ?? "text-zinc-400 border-zinc-700"
                }`}
              >
                {note.tag}
              </span>
              <span className="text-sm font-medium text-zinc-200">{note.title}</span>
            </div>
            <span className="shrink-0 font-mono text-xs text-zinc-500">
              {note.readTime} read →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
