import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ENGINEERING_NOTES } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Engineering Notes — RFCs & Postmortems",
  description: "Technical notes, RFCs, and postmortems on platform engineering and full-stack systems.",
};

export default function NotesIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition-colors hover:text-zinc-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Home
      </Link>

      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-zinc-50">
        Engineering Notes
      </h1>
      <p className="mt-2 text-sm text-zinc-400">
        Short RFCs, debugging postmortems, and architecture patterns from production systems.
      </p>

      <div className="mt-8 space-y-4">
        {ENGINEERING_NOTES.map((note) => (
          <Link
            key={note.slug}
            href={`/notes/${note.slug}`}
            className="block rounded-xl border border-zinc-800 bg-[#111114] p-5 transition-colors hover:border-zinc-700"
          >
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="text-zinc-500">{note.date}</span>
              <span className="rounded border border-zinc-700 bg-[#09090B] px-1.5 py-0.5 text-[10px] text-blue-400">
                {note.tag}
              </span>
              <span className="text-zinc-500">{note.readTime}</span>
            </div>
            <h2 className="mt-2 text-lg font-medium text-zinc-100">{note.title}</h2>
            <p className="mt-1.5 text-sm text-zinc-400">{note.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
