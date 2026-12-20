import { Hero } from "@/components/home/Hero";
import { ControlPlaneSimulator } from "@/components/home/ControlPlaneSimulator";
import { CaseStudyCard } from "@/components/home/CaseStudyCard";
import { CapabilitiesGrid } from "@/components/home/CapabilitiesGrid";
import { NotesPreview } from "@/components/home/NotesPreview";
import { ConnectSection } from "@/components/home/ConnectSection";
import { CASE_STUDIES } from "@/data/portfolio";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ControlPlaneSimulator />

      <section id="work" className="mx-auto max-w-5xl px-4 pt-16 sm:px-6">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="font-mono text-xs tracking-wider text-zinc-400">
            01 / SELECTED CASE STUDIES
          </h2>
          <span className="font-mono text-xs text-zinc-500">
            {CASE_STUDIES.length} production systems
          </span>
        </div>

        <div className="space-y-4">
          {CASE_STUDIES.map((study) => (
            <CaseStudyCard key={study.slug} study={study} />
          ))}
        </div>
      </section>

      <CapabilitiesGrid />
      <NotesPreview />
      <ConnectSection />
    </>
  );
}
