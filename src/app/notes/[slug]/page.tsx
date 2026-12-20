import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ENGINEERING_NOTES } from "@/data/portfolio";

export function generateStaticParams() {
  return ENGINEERING_NOTES.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = ENGINEERING_NOTES.find((n) => n.slug === slug);
  if (!note) return { title: "Note Not Found" };
  return {
    title: note.title,
    description: note.summary,
  };
}

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note = ENGINEERING_NOTES.find((n) => n.slug === slug);
  if (!note) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/notes"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition-colors hover:text-zinc-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Notes
      </Link>

      <header className="mt-6 border-b border-zinc-800/80 pb-6">
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="text-zinc-500">{note.date}</span>
          <span className="rounded border border-zinc-700 bg-[#111114] px-2 py-0.5 text-blue-400">
            {note.tag}
          </span>
          <span className="text-zinc-500">{note.readTime} read</span>
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-50">
          {note.title}
        </h1>
        <p className="mt-3 text-base text-zinc-400">{note.summary}</p>
      </header>

      <div className="mt-8 space-y-8">
        {note.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-mono text-sm font-semibold text-zinc-100">
              {section.heading}
            </h2>
            <div className="mt-2.5 space-y-3 text-base leading-relaxed text-zinc-300">
              {section.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {section.code && (
              <pre className="mt-4 overflow-x-auto rounded-lg border border-zinc-800 bg-[#111114] p-4 font-mono text-xs leading-relaxed text-zinc-200">
                <code>{section.code}</code>
              </pre>
            )}
          </section>
        ))}
      </div>
    </article>
  );
}
